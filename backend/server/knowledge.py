from fastapi import APIRouter
from sqlalchemy import select
from sqlmodel import Session

from backend.configure import Configure
from backend.models import Knowledge, KnowledgePublic
from backend.server.types import R


router = APIRouter(prefix="/knowledge", tags=["knowledge"])


@router.post('/save', response_model=R[Knowledge])
def create_knowledge(knowledge: Knowledge):
    """
        create knowledge
    """
    with Session(Configure.database.engine) as session:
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
