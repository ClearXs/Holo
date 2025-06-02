from typing import List, Optional
import uuid
from fastapi import APIRouter, UploadFile
from sqlmodel import Session, col, func, select

from backend.configure import Configure
from backend.models import Episode, EpisodeParams, EpisodeUpdate
from backend.server.types import R, Filter, Page, Sort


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
        db_graph_schema = session.exec(stmt).one()
        session.delete(db_graph_schema)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.delete('/multi_delete', response_model=R[bool])
def multi_delete(episode_ids: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(Episode).where(
            col(Episode.id).in_(episode_ids))
        db_graph_schemas = session.exec(stmt).all()
        for db_graph_schema in db_graph_schemas:
            session.delete(db_graph_schema)
            session.commit()

    return R(code=200, msg="success", data=True)


@router.post('/extract_file_content')
def extract_file_content(files: List[UploadFile], episode_params: EpisodeParams):

    pass
