from typing import List, Optional
import uuid
from fastapi import APIRouter
from sqlmodel import Session, col, func, select

from backend.config.configure import Configure
from backend.server.models import QA, QAUpdate
from backend.server.types import R, Filter, Page, Sort
from sqlalchemy import text as sa_text

router = APIRouter(prefix="/qa", tags=["qa"])


@router.post('/save', response_model=R[bool])
async def save_qa(qa: QA):
    with Session(Configure.database.engine) as session:
        session.add(qa)
        session.commit()
        session.close()

    return R(code=200, msg="success", data=True)


@router.post("/update", response_model=R[bool])
async def update_qa(qa_update: QAUpdate):
    with Session(Configure.database.engine) as session:
        stmt = select(QA).where(QA.id == uuid.UUID(qa_update['id']))
        db_qa = session.exec(stmt).one()
        db_qa.question = qa_update['question']
        db_qa.answer = qa_update['answer']
        session.add(db_qa)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.post("/page", response_model=R[Page[QA]])
async def get_qa_page(
    page: int,
    page_size: int,
    filters: Optional[List[Filter]] = None,
    sorts: Optional[List[Sort]] = None
):
    with Session(Configure.database.engine) as session:
        clause = []
        if filters is not None:
            for col_filter in filters:
                if col_filter.id == 'question':
                    clause.append(col(QA.question).like(
                        f"%{col_filter.value}%"))
                    continue
                if col_filter.id == 'knowledge_id':
                    clause.append(col(QA.knowledge_id) ==
                                  uuid.UUID(col_filter.value))
                    continue
                if col_filter.id == 'source':
                    clause.append(col(QA.source) == col_filter.value)
                    continue

        if sorts is not None:
            for sort in sorts:
                if sort.desc == False:
                    clause.append(col(QA[sort.id]).asc())
                elif sort.desc:
                    clause.append(col(QA[sort.id]).desc())

        count = session.exec(
            select(func.count(col(QA.id)).label("count")).where(*clause)).first()

        results = session.exec(select(QA).where(
            *clause).offset(page * page_size).limit(page_size)).all()

    return R(code=200, msg="success", data=Page(page=page, page_size=page_size, total=count, data=results))


@router.get("/list")
async def get_qa_list(
    knowledge_id: str = None,
    question: str = None,
):
    with Session(Configure.database.engine) as session:
        query = select(QA)

        if question is not None:
            query = query.where(QA.question.like(f"%{question}%"))

        if knowledge_id is not None:
            query = query.where(
                QA.knowledge_id == uuid.UUID(knowledge_id))

        docs = session.exec(query).all()
    return R(code=200, msg="success", data=docs)


@router.get("/delete", response_model=R[bool])
async def delete_qa(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(QA).where(QA.id == uuid.UUID(id))
        db_qa = session.exec(stmt).one()
        session.delete(db_qa)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.delete('/multi_delete', response_model=R[bool])
def multi_delete(qa_ids: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(QA).where(col(QA.id).in_(qa_ids))
        db_qas = session.exec(stmt).all()
        for db_qa in [qa for qa in db_qas]:
            session.delete(db_qa)
            session.commit()

    return R(code=200, msg="success", data=True)


@router.get("/random", response_model=R[List[QA]])
async def random(limit: int = 2):
    with Session(Configure.database.engine) as session:
        stmt = sa_text(f'SELECT * FROM qa ORDER BY RANDOM() LIMIT {limit}')
        qa_list = session.exec(stmt).all()

    return R(code=200, msg="success", data=qa_list)
