import pathlib
from typing import List
from fastapi import APIRouter

from backend.configure import Configure
from backend.llm.data_agent import setup
from backend.server.types import R, Chunk
from llama_index.core import load_index_from_storage, StorageContext
from llama_index.core.indices.keyword_table import KeywordTableIndex

router = APIRouter(prefix="/chunk", tags=["chunk"])


@router.get('/list')
def lists(doc_id: str):
    setup()

    chroma = Configure.vector_store.chroma
    try:
        coll = chroma.get_collection(doc_id)
    except Exception as e:
        return R(code=500, msg="failed", data=str(e))

    chunks = coll.get()

    keyword_dir = pathlib.Path(Configure.data_dir).joinpath(
        str(doc_id)).joinpath('keyword')

    keywords_map = {}

    try:
        keyword_index = load_index_from_storage(
            storage_context=StorageContext.from_defaults(persist_dir=keyword_dir))
        keywords_map = transform_keywords(keyword_index)
    except Exception as e:
        pass

    results: List[Chunk] = []
    for (i, id) in enumerate(chunks['ids']):
        results.append({
            "id": id,
            "metadata": chunks['metadatas'][i],
            "document": chunks['documents'][i],
            "keywords": keywords_map.get(id)
        })
    return R(code=200, msg="", data=results)


@router.post('/add')
def add(doc_id: str):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(doc_id)

    # build documents
    pass


@router.delete('/delete')
def delete(doc_id: str):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(doc_id)

    # delete documents
    pass


@router.post('/update')
def update(doc_id: str):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(doc_id)

    # update documents
    pass


def transform_keywords(keyword_index: KeywordTableIndex):
    id_keywords_map = {}
    for keyword, id_set in keyword_index.index_struct.table.items():
        id = id_set.pop()
        if id_keywords_map.get(id) is None:
            id_keywords_map[id] = []
        id_keywords_map[id].append(keyword)

    return id_keywords_map
