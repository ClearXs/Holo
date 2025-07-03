import json
from typing import List, Optional
import uuid
from fastapi import APIRouter, Form, UploadFile
from sqlmodel import Session, col, func, select

from backend.config.configure import Configure
from backend.llms.graphify import Graphify
from backend.llms.util import get_model_key, read_document_summary, read_upload_file_content
from backend.server.models import Episode, EpisodeParams, EpisodeUpdate, GraphSchema, Knowledge
from backend.server.types import R, ExtractionFileContent, Filter, Page, Sort

from llama_index.core.prompts import RichPromptTemplate
from llama_index.core.base.llms.types import ChatMessage, MessageRole

router = APIRouter(prefix="/episode", tags=["episode"])


@router.post('/save', response_model=R[bool])
async def save_episode(episode: Episode):
    with Session(Configure.database.engine) as session:
        episode.status = 'pending'
        session.add(episode)
        session.commit()
        session.close()

    return R(code=200, msg="success", data=True)


@router.post("/update", response_model=R[bool])
async def update_episode(schema: EpisodeUpdate):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(Episode.id == schema['id'])
        db_schema = session.exec(stmt).one()
        db_schema.params = schema['params'].model_dump()
        db_schema.name = schema['name']
        db_schema.description = schema['description']
        session.add(db_schema)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.post("/page", response_model=R[Page[Episode]])
async def get_episode_page(
    page: int,
    page_size: int,
    filters: Optional[List[Filter]] = None,
    sorts: Optional[List[Sort]] = None
):
    with Session(Configure.database.engine) as session:
        clause = []
        if filters is not None:
            for filter in filters:
                if filter.id == 'name':
                    clause.append(col(Episode.name).like(
                        f"%{filter.value}%"))
                    continue
                if filter.id == 'description':
                    clause.append(col(Episode.description) == filter.value)
                    continue

        if sorts is not None:
            for sort in sorts:
                if sort.desc == False:
                    clause.append(col(Episode[sort.id]).asc())
                elif sort.desc:
                    clause.append(col(Episode[sort.id]).desc())

        count = session.exec(
            select(func.count(Episode.id).label("count")).where(*clause)).first()

        results = session.exec(select(Episode).where(
            *clause).offset(page * page_size).limit(page_size)).all()

    return R(code=200, msg="success", data=Page(page=page, page_size=page_size, total=count, data=results))


@router.get("/list")
async def get_episode_list(
    knowledge_id: str = None,
    name: str = None,
):
    with Session(Configure.database.engine) as session:
        query = select(Episode)

        if name is not None:
            query = query.where(Episode.name.like(f"%{name}%"))

        if knowledge_id is not None:
            query = query.where(
                Episode.knowledge_id == uuid.UUID(knowledge_id))

        docs = session.exec(query).all()
    return R(code=200, msg="success", data=docs)


@router.get("/delete", response_model=R[bool])
async def delete_episode(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(Episode.id == uuid.UUID(id))
        db_episode = session.exec(stmt).one()
        if db_episode is not None:
            await _association_remove_episode(db_episode)
            session.delete(db_episode)
            session.commit()
    return R(code=200, msg="success", data=True)


@router.delete('/multi_delete', response_model=R[bool])
async def multi_delete(episode_ids: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(
            col(Episode.id).in_(episode_ids))
        db_episodes = session.exec(stmt).all()
        for db_episode in db_episodes:
            await _association_remove_episode(db_episode)
            session.delete(db_episode)
            session.commit()

    return R(code=200, msg="success", data=True)


@router.post('/extract_file_content', response_model=R[ExtractionFileContent])
async def extract_file_content(files: List[UploadFile], episode_params: str = Form(...)):

    try:
        params: EpisodeParams = json.loads(episode_params)
    except json.JSONDecodeError:
        return R(code=400, msg="Invalid JSON format for episode_params", data=None)
    model = params['model']
    method = params['method']

    # first read upload file content
    text = await read_upload_file_content(files)
    # then read file summary
    summary = await read_document_summary(model, text)

    if method == 'text' or method == 'message':
        result = ExtractionFileContent(
            name=files[0].filename, summary=summary, content=text)
        return R(code=200, msg="success", data=result)

    llm = get_model_key(model).getLLM()

    if llm is None:
        return R(code=500, msg="LLM model not found", data=None)

    schema_id = params.get('schema_id', None)
    if schema_id is not None:
        with Session(Configure.database.engine) as session:
            stmt = select(GraphSchema).where(
                GraphSchema.id == uuid.UUID(schema_id))
            schema = session.exec(stmt).one()
            graph_schema = schema.graph_schema

    json_schema_to_json_prompt = Configure.config.prompts.json_schema_to_json_prompt
    system_content = RichPromptTemplate(
        Configure.config.prompts.json_schema_to_json_prompt).format('json_schema', graph_schema) if schema_id is not None else json_schema_to_json_prompt

    res = llm.chat([ChatMessage(role=MessageRole.SYSTEM, content=system_content),
                    ChatMessage(role=MessageRole.USER, content=text)])

    content = res.message.content
    content = content.replace('```json', '')
    content = content.replace('```', '')

    result = ExtractionFileContent(
        name=files[0].filename, summary=summary, content=content)
    return R(code=200, msg="success", data=result)


async def _association_remove_episode(episode: Episode):
    if episode.graphiti_episode_uuid is not None:
        await Graphify(episode).remove()
