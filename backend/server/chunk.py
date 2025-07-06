import json
from typing import List
import uuid
from fastapi import APIRouter
from sqlalchemy import select
from sqlmodel import Session

from backend.config.configure import Configure
from backend.llms.util import get_embeddings_model, setup
from backend.server.models import Document, Knowledge, RetrievalTesting, VectorQuery
from backend.server.types import R, Chunk, SimilarityChunk

from llama_index.core.vector_stores.types import VectorStoreQuery, MetadataFilter

router = APIRouter(prefix="/chunk", tags=["chunk"])


@router.get('/list')
def lists(knowledge_id: str, doc_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == uuid.UUID(doc_id))
        result = session.exec(stmt).first()
        doc = result[0]

    chunk_params = doc.chunk_params
    setup(chunk_params.get('model'),
          embeddings_model=chunk_params.get('embeddings_model'))

    chroma = Configure.vector_store.chroma
    try:
        coll = chroma.get_collection(knowledge_id)
    except Exception as e:
        return R(code=500, msg="failed", data=str(e))

    # query chunks by doc_id
    chunks = coll.get(where={"_doc_id": doc_id})

    results: List[Chunk] = []
    for (i, id) in enumerate(chunks['ids']):
        metadata = chunks['metadatas'][i]
        embedding = chunks['embeddings'][i] if chunks['embeddings'] else []
        results.append({
            "id": id,
            "metadata": metadata,
            "document": chunks['documents'][i],
            "embedding": embedding,
        })
    return R(code=200, msg="", data=results)


@router.post('/query')
def query(knowledge_id: str, query: VectorQuery):
    with Session(Configure.database.engine) as session:
        session.add(RetrievalTesting(
            query=query.model_dump(), knowledge_id=uuid.UUID(knowledge_id)))
        session.commit()

    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(knowledge_id)

    from llama_index.vector_stores.chroma import ChromaVectorStore
    vector_store = ChromaVectorStore(chroma_collection=coll)

    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == uuid.UUID(knowledge_id))
        result = session.exec(stmt).first()
        knowledge = result[0]

    settings = knowledge.settings
    embeddings_model = get_embeddings_model(
        embeddings_model=settings['embeddings_model'])
    query_str = query.query_str
    query_embedding = embeddings_model.get_query_embedding(query_str)
    query.query_embedding = query_embedding

    result = vector_store.query(query=query)
    nodes = result.nodes

    chunks: List[SimilarityChunk] = []
    for (i, node) in enumerate(nodes):
        chunks.append(SimilarityChunk(
            id=node.id_, document=node.get_content(), embedding=node.embedding, metadata=node.metadata, similarity=result.similarities[i] if result.similarities is not None else None))

    return R(code=200, msg="", data=chunks)


@router.post('/query_doc')
def query_doc(knowledge_id: str, doc_id: str, query: VectorStoreQuery):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(knowledge_id)

    from llama_index.vector_stores.chroma import ChromaVectorStore
    vector_store = ChromaVectorStore(chroma_collection=coll)
    query.filters = MetadataFilter(key="_doc_id", value=doc_id)

    result = vector_store.query(query=query)
    nodes = result.nodes

    chunks: List[SimilarityChunk] = []
    for (i, node) in enumerate(nodes):
        chunks.append(SimilarityChunk(
            id=node.id_, document=node.get_content(), embedding=node.get_embedding(), metadata=node.metadata, similarity=result.similarities[i]))

    return R(code=200, msg="", data=chunks)


@router.delete('/delete')
def delete(knowledge_id: str, chunk_id: str):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(knowledge_id)
    coll.delete(ids=[chunk_id])

    return R(code=200, msg="", data=True)


@router.delete('/batch_delete')
def batch_delete(knowledge_id: str, chunk_ids: List[str]):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(knowledge_id)
    coll.delete(ids=chunk_ids)

    return R(code=200, msg="", data=True)


@router.put('/update')
def update(knowledge_id: str, doc_id: str, chunk: Chunk):

    with Session(Configure.database.engine) as session:
        stmt = select(Document).where(Document.id == doc_id)
        result = session.exec(stmt).first()
        doc = result[0]

    chunk_params = json.loads(doc.chunk_params)

    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(knowledge_id)

    from llama_index.core.vector_stores.utils import metadata_dict_to_node
    setup(chunk_params.get('model'), chunk_params.get('embeddings_model'))
    node = metadata_dict_to_node(chunk.metadata)
    node.set_content(chunk.document)
    node.metadata['_keywords'] = chunk.metadata['_keywords']

    from llama_index.core import Settings
    nodes = Settings.embed_model(nodes=[node])
    node = nodes[0]
    embeddings = []
    metadatas = []
    ids = []
    documents = []

    embeddings.append(node.get_embedding())
    from llama_index.core.vector_stores.utils import node_to_metadata_dict
    metadata_dict = node_to_metadata_dict(
        node, remove_text=True, flat_metadata=True
    )
    for key in metadata_dict:
        if metadata_dict[key] is None:
            metadata_dict[key] = ""
    metadatas.append(metadata_dict)
    ids.append(node.node_id)
    from llama_index.core.schema import MetadataMode
    documents.append(node.get_content(metadata_mode=MetadataMode.NONE))

    coll.update(ids=ids, metadatas=metadatas, embeddings=embeddings,
                documents=documents)

    return R(code=200, msg="", data=True)
