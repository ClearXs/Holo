from typing import List
import uuid
from fastapi import APIRouter
from sqlalchemy import select
from sqlmodel import Session, col

from backend.configure import Configure
from backend.models import Knowledge, KnowledgeSettings, RetrievalTesting, VectorQuery
from backend.server.types import R
from backend.llm.retrieval import retrieval as vector_retrieval
from llama_index.core.response import Response

router = APIRouter(prefix="/knowledge", tags=["knowledge"])


@router.post('/save', response_model=R[Knowledge])
def create_knowledge(knowledge: Knowledge):
    """
        create knowledge
    """
    with Session(Configure.database.engine) as session:
        knowledge.settings = get_default_settings()
        session.add(knowledge)
        chroma = Configure.vector_store.chroma
        chroma.create_collection(str(knowledge.id))
        session.commit()
        session.close()

    return R(code=200, msg="success", data=knowledge)


@router.put('/update', response_model=R[Knowledge])
def update_knowledge(knowledge: Knowledge):
    """
        update knowledge
    """
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == knowledge.id)
        db_knowledge = session.exec(stmt).one()[0]
        db_knowledge.name = knowledge.name
        db_knowledge.description = knowledge.description
        session.add(db_knowledge)
        session.commit()
        session.refresh(db_knowledge)
        return R(code=200, msg="success", data=db_knowledge)


@router.get('/list', response_model=R[list[Knowledge]])
def list_knowledge():
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).limit(10)
        result = session.exec(stmt).all()

    return R(code=200, msg="success", data=[row[0] for row in result])


@router.get('/details', response_model=R[Knowledge])
def get_knowledge(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == id)
        result = session.exec(stmt).first()

    return R(code=200, msg="success", data=result[0])


@router.delete('/delete', response_model=R[bool])
def delete_knowledge(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == id)
        result = session.exec(stmt).first()
        if result is None:
            return R(code=404, msg="knowledge not found", data=False)

        session.delete(result[0])
        session.commit()

    chroma = Configure.vector_store.chroma
    chroma.delete_collection(id)

    return R(code=200, msg="success", data=True)


@router.put('/update_settings', response_model=R[bool])
async def update_settings(knowledge_id: str, settings: KnowledgeSettings):
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == uuid.UUID(knowledge_id))
        db_knowledge = session.exec(stmt).one()[0]
        db_knowledge.settings = settings
        session.add(db_knowledge)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.post('/retrieval_testing', response_model=R[Response])
def retrieval_testing(knowledge_id: str, query: VectorQuery):
    with Session(Configure.database.engine) as session:
        session.add(RetrievalTesting(
            query=query, knowledge_id=uuid.UUID(knowledge_id)))
        session.commit()

    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == uuid.UUID(knowledge_id))
        knowledge = session.exec(stmt).one()[0]

    r = vector_retrieval(knowledge_list=[knowledge], query=query)
    return R(code=200, msg='', data=r)


@router.post('/retrieval', response_model=R[Response])
def retrieval(knowledge_ids: List[str], query: VectorQuery):
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(col(Knowledge.id).in_(knowledge_ids))
        knowledges = session.exec(stmt).all()

    r = vector_retrieval(knowledge_list=[
                         knowledge[0] for knowledge in knowledges], query=query)
    return R(code=200, msg='', data=r)


def get_default_settings() -> KnowledgeSettings:
    return {
        "chunk_size": 1024,
        "chunk_overlap": 1,
        "splitter": "sentence",
        "separator": '\n',
        "chunk_method": "text",
        "model": 'gpt-4o',
        "embeddings_model": 'text-embedding-ada-002',
    }
