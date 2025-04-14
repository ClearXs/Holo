from typing import List
import uuid
from fastapi import APIRouter
from sqlmodel import Session, select

from backend.configure import Configure
from backend.models import RetrievalTesting
from backend.server.types import R

router = APIRouter(prefix="/retrieval_testing", tags=['retrieval_testing'])


@router.get('/list', response_model=R[List[RetrievalTesting]])
def list_retrieval_testing(knowledge_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(RetrievalTesting).where(
            RetrievalTesting.knowledge_id == uuid.UUID(knowledge_id))
        result = session.exec(stmt).all()

    return R(code=200, msg="success", data=[row[0] for row in result])
