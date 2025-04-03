

import asyncio
from typing import List, Optional
import uuid
from fastapi import APIRouter, UploadFile
from sqlalchemy import select
from sqlmodel import Session

from backend.configure import Configure
from backend.llm.embedding import Embedding
from backend.llm.retrieval import Retriever
from backend.models import Document, DocumentPublic
from backend.server.types import R, Page

router = APIRouter(prefix="/doc", tags=["doc"])


@router.post('/upload', response_model=R[bool])
async def upload(knowledge_id: str, files: list[UploadFile]):
    docs = []
    with Session(Configure.database.engine) as session:
        for file in files:
            doc = Document(id=uuid.uuid4(), name=file.filename,
                           knowledge_id=uuid.UUID(knowledge_id),
                           chunk_params={"chunk_size": 1024, "chunk_overlap": 100, "separator": ""})
            try:
                await put_file(doc, file)
            except Exception as e:
                return R(code=500, msg="failed", data=str(e))
            docs.append(doc)
        session.add_all(docs)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.get('/list', response_model=R[List[DocumentPublic]])
def list_documents(knowledge_id: str, name: Optional[str] = None):
    with Session(Configure.database.engine) as session:

        query = select(Document)

        if name is not None:
            query = query.where(Document.name.like(f"%{name}%"))

        query = query.where(
            Document.knowledge_id == uuid.UUID(knowledge_id))

        docs = session.exec(query).all()
    return R(code=200, msg="success", data=[doc[0] for doc in docs])


@router.get('/page', response_model=R[Page[DocumentPublic]])
def page_documents(
    knowledge_id: str,
    page: int = 1,
    page_size: int = 10,
    name: Optional[str] = None
):
    with Session(Configure.database.engine) as session:
        query = select(Document)

        if name is not None:
            query = query.where(Document.name.like(f"%{name}%"))

        query = query.where(
            Document.knowledge_id == uuid.UUID(knowledge_id))

        docs = session.exec(query).all()
        total = len(docs)
        docs = docs[(page - 1) * page_size:page * page_size]
        data = Page(page=page, page_size=page_size,
                    total=total, data=[doc[0] for doc in docs])
    return R(code=200, msg="success", data=data)


@router.get('/details', response_model=R[DocumentPublic])
def details(doc_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == doc_id)
        result = session.exec(stmt).first()
    return R(code=200, msg="success", data=result[0])


@router.get('/extract')
def extract(doc_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        result = session.exec(stmt).first()
        asyncio.run(Embedding(result[0]).extract_and_save())
    return R(code=200, msg="success", data=result)


@router.get('/retrieval')
def retrieval(doc_id: str, question: str, similarity_top_k: int = 3, num_chunks_per_query: int = 5):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        result = session.exec(stmt).first()
        result = Retriever(result[0]).retrieval(
            question, similarity_top_k=similarity_top_k, num_chunks_per_query=num_chunks_per_query)
    return R(code=200, msg="success", data=result)


@router.get('/evaluation')
def evaluation(doc_id: str, question: str):
    """
    Evaluation chunks
    """
    return {"message": "Evaluation chunks"}


async def put_file(doc: Document, file: UploadFile):
    file_path = Configure.data_dir.joinpath(
        str(doc.id)).joinpath(file.filename)
    file_path.parent.mkdir(parents=True, exist_ok=True)

    data = await file.read()

    with open(file_path, "wb") as f:
        f.write(data)
