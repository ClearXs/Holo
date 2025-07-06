from typing import List, Optional
import uuid
from fastapi import APIRouter, BackgroundTasks, UploadFile
from sqlalchemy import select
from sqlmodel import Session, col

from backend.config.configure import Configure
from backend.llms.embedding import embeddings_preview, extract_and_save
from backend.llms.util import is_audio, is_document, is_picture, is_video
from backend.server.models import ChunkParams, Document, DocumentAddPublic, DocumentPublic, DocumentUpdatePublic, Knowledge, KnowledgeSettings
from backend.server.types import R, Page
from backend.util.util import write_file

router = APIRouter(prefix="/doc", tags=["doc"])


@router.post('/upload', response_model=R[bool])
async def upload(knowledge_id: str, files: list[UploadFile]):
    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == uuid.UUID(knowledge_id))
        knowledge = session.exec(stmt).one()[0]
        file_paths = []
        for file in files:
            chunk_method = _get_chunk_method(file.filename)
            chunk_params = _get_default_chunk_params(
                KnowledgeSettings.model_validate(knowledge.settings) if knowledge else None)
            chunk_params['chunk_method'] = chunk_method
            try:
                path = await write_file(file, data_dir=Configure.data_dir)
                file_paths.append(path)
            except Exception as e:
                return R(code=500, msg="failed", data=str(e))

        if chunk_method == 'picture':
            chunk_params['pictures'] = [str(filepath)
                                        for filepath in file_paths]
        elif chunk_method == 'docs':
            chunk_params['docs'] = [str(filepath)
                                    for filepath in file_paths]
        elif chunk_method == 'media':
            chunk_params['medias'] = [str(filepath)
                                      for filepath in file_paths]

        doc = Document(id=uuid.uuid4(), name=file.filename,
                       knowledge_id=uuid.UUID(knowledge_id),
                       chunk_params=chunk_params)
        session.add(doc)
        session.commit()
        session.refresh(doc)
    return R(code=200, msg="success", data=True)


@router.post('/add', response_model=R[bool])
async def add(doc_add: DocumentAddPublic):
    doc: Document = Document(
        name=doc_add["name"],
        knowledge_id=uuid.UUID(doc_add['knowledge_id']),
    )
    if doc.chunk_params is None:
        doc.chunk_params = _get_default_chunk_params()
    with Session(Configure.database.engine) as session:
        doc.status = 'pending'
        session.add(doc)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.post('/add_and_process', response_model=R[bool])
async def add_and_process(doc_add: DocumentAddPublic, background_tasks: BackgroundTasks):
    doc: Document = Document(
        name=doc_add["name"],
        knowledge_id=uuid.UUID(doc_add['knowledge_id']),
        chunk_params=doc_add['chunk_params'].model_dump()
    )
    if doc.chunk_params is None:
        chunk_method = _get_chunk_method(doc.name)
        chunk_params = _get_default_chunk_params()
        chunk_params['chunk_method'] = chunk_method
        doc.chunk_params = _get_default_chunk_params()
    with Session(Configure.database.engine) as session:
        doc.status = 'pending'
        session.add(doc)
        session.commit()
        session.refresh(doc)

    if _validate_chunk_params(doc.chunk_params) == False:
        raise ValueError("model or embeddings_model is None")

    background_tasks.add_task(extract_and_save, doc)
    return R(code=200, msg="success", data=True)


@router.put('/update', response_model=R[bool])
async def update(doc_update: DocumentUpdatePublic):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_update.id))
        db_doc = session.exec(stmt).one()[0]
        db_doc.name = doc_update.name
        session.add(db_doc)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.put('/update_chunk_params', response_model=R[bool])
async def update_chunk_params(doc_id: str, chunk_params: dict):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        db_doc = session.exec(stmt).one()[0]
        db_doc.chunk_params = chunk_params
        session.add(db_doc)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.delete('/delete', response_model=R[bool])
def delete(doc_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        db_doc = session.exec(stmt).one()[0]

        # remove folder
        file_path = Configure.data_dir.joinpath(
            str(db_doc.id)).joinpath(db_doc.name)
        if file_path.exists():
            import shutil
            shutil.rmtree(file_path, ignore_errors=True)

        # remove chunks from vector store
        chroma = Configure.vector_store.chroma
        coll = chroma.get_collection(str(db_doc.knowledge_id))
        coll.delete(where={"doc_id": str(db_doc.id)})

        # remove documents from database
        session.delete(db_doc)
        session.commit()
    return R(code=200, msg="success", data=True)


@router.delete('/multi_delete', response_model=R[bool])
def multi_delete(doc_ids: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(col(Document.id).in_(
            [uuid.UUID(doc_id) for doc_id in doc_ids]))
        db_docs = session.exec(stmt)
        for db_doc in [doc[0] for doc in db_docs]:
            # remove folder
            file_path = Configure.data_dir.joinpath(
                str(db_doc.id)).joinpath(db_doc.name)
            if file_path.exists():
                import shutil
                shutil.rmtree(file_path, ignore_errors=True)

            # remove chunks from vector store
            chroma = Configure.vector_store.chroma
            coll = chroma.get_collection(str(db_doc.knowledge_id))
            coll.delete(where={"doc_id": str(db_doc.id)})
            # remove documents from database
            session.delete(db_doc)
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
        result = session.exec(stmt).one()[0]
    return R(code=200, msg="success", data=result[0])


@router.get('/extract')
async def extract(doc_id: str, background_tasks: BackgroundTasks):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        doc = session.exec(stmt).one()[0]

    if _validate_chunk_params(ChunkParams.model_validate(doc.chunk_params)) == False:
        raise ValueError("model or embeddings_model is None")

    background_tasks.add_task(extract_and_save, doc)
    return R(code=200, msg="success", data=True)


@router.post('/preview')
def preview(chunk_params: ChunkParams):
    result = embeddings_preview(chunk_params=chunk_params)
    return R(code=200, msg="success", data=result)


@router.get('/evaluation')
def evaluation(doc_id: str, question: str):
    """
    Evaluation chunks
    """
    return {"message": "Evaluation chunks"}


def _get_chunk_method(filename: str):
    if is_picture(filename=filename):
        return 'picture'
    elif is_audio(filename=filename):
        return 'media'
    elif is_video(filename=filename):
        return 'media'
    elif is_document(filename=filename):
        return 'docs'
    else:
        return 'text'


def _validate_chunk_params(chunk_params: ChunkParams) -> bool:
    if chunk_params.model is None or chunk_params.embeddings_model is None:
        return False
    return True


def _get_default_chunk_params(settings: Optional[KnowledgeSettings]) -> ChunkParams:
    chunk_size = settings.chunk_size if settings else 1024
    chunk_overlap = settings.chunk_overlap if settings else 1
    splitter = settings.splitter if settings else "splitter"
    separator = settings.separator if settings else "\\n"
    model = settings.model if settings else None
    embeddings_model = settings.embeddings_model if settings else None
    prompts = Configure.config.prompts

    return {
        "chunk_size": chunk_size,
        "chunk_overlap": chunk_overlap,
        "splitter": splitter,
        "separator": separator,
        "chunk_method": "text",
        "model": model,
        "embeddings_model": embeddings_model,
        "keyword_prompt": prompts.keyword_extract_prompt,
        "enable_qa": True,
        "qa_prompt": prompts.qa_text_prompt,
        "qa_num": 2
    }
