from typing import List, Optional
import uuid
from fastapi import APIRouter, Form, UploadFile
from sqlmodel import Session, col, func, select

from backend.config.configure import Configure
from backend.llms.graphify import extraction_json_schema
from backend.server.models import GraphSchema, GraphSchemaUpdate, Knowledge
from backend.server.types import R, Filter, Page, Sort


router = APIRouter(prefix="/graph_schema", tags=["graph_schema"])


@router.post('/save', response_model=R[bool])
async def save_graph_schema(schema: GraphSchema):
    with Session(Configure.database.engine) as session:
        session.add(schema)
        session.commit()
        session.close()

    return R(code=200, msg="success", data=True)


@router.post("/update", response_model=R[bool])
async def update_graph_schema(schema: GraphSchemaUpdate):
    with Session(Configure.database.engine) as session:
        stmt = select(GraphSchema).where(GraphSchema.id == schema['id'])
        db_schema = session.exec(stmt).one()
        db_schema.graph_schema = schema["graph_schema"]
        session.add(db_schema)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.post("/page", response_model=R[Page[GraphSchema]])
async def get_graph_schema_page(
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
                    clause.append(col(GraphSchema.name).like(
                        f"%{filter.value}%"))
                    continue
                if filter.id == 'description':
                    clause.append(col(GraphSchema.description) == filter.value)
                    continue

        if sorts is not None:
            for sort in sorts:
                if sort.desc == False:
                    clause.append(col(GraphSchema[sort.id]).asc())
                elif sort.desc:
                    clause.append(col(GraphSchema[sort.id]).desc())

        count = session.exec(
            select(func.count(GraphSchema.id).label("count")).where(*clause)).first()

        results = session.exec(select(GraphSchema).where(
            *clause).offset(page * page_size).limit(page_size)).all()

    return R(code=200, msg="success", data=Page(page=page, page_size=page_size, total=count, data=results))


@router.get("/list")
async def get_graph_schema_list(
    knowledge_id: str = None,
    name: str = None,
):
    with Session(Configure.database.engine) as session:
        query = select(GraphSchema)

        if name is not None:
            query = query.where(GraphSchema.name.like(f"%{name}%"))

        if knowledge_id is not None:
            query = query.where(
                GraphSchema.knowledge_id == uuid.UUID(knowledge_id))

        docs = session.exec(query).all()
    return R(code=200, msg="success", data=docs)


@router.get("/delete", response_model=R[bool])
async def delete_graph_schema(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(GraphSchema).where(GraphSchema.id == uuid.UUID(id))
        db_graph_schema = session.exec(stmt).one()
        session.delete(db_graph_schema)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.delete('/multi_delete', response_model=R[bool])
def multi_delete(graph_schema_ids: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(GraphSchema).where(
            col(GraphSchema.id).in_(graph_schema_ids))
        db_graph_schemas = session.exec(stmt).all()
        for db_graph_schema in db_graph_schemas:
            session.delete(db_graph_schema)
            session.commit()

    return R(code=200, msg="success", data=True)


@router.post('/to_json_schema', response_model=R[dict])
async def to_json_schema(knowledge_id: str, extraction_prompt: str = Form(...), files: List[UploadFile] = []):
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == uuid.UUID(knowledge_id))
        knowledge = session.exec(stmt).one()
        settings = knowledge.settings
        model = settings.get(
            'model', 'gpt-4o') if settings else Configure.config.llm
        json_schema = await extraction_json_schema(model, extraction_prompt, files)
        return R(code=200, msg="success", data=json_schema)
