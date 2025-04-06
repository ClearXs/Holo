from typing import List
from fastapi import APIRouter, UploadFile

from backend.configure import Configure
from backend.llm.keyword import get_keyword_index
from backend.llm.util import setup
from backend.server.types import R, Chunk
from llama_index.core.indices.keyword_table import KeywordTableIndex

router = APIRouter(prefix="/chunk", tags=["chunk"])


@router.get('/list')
def lists(knowledge_id: str, doc_id: str):
    setup()

    chroma = Configure.vector_store.chroma
    try:
        coll = chroma.get_collection(knowledge_id)
    except Exception as e:
        return R(code=500, msg="failed", data=str(e))

    # query chunks by doc_id
    chunks = coll.get(where={"doc_id": doc_id})

    # build documents keywords
    keywords_map = {}
    try:
        keyword_index = get_keyword_index(doc_id)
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


@router.post('/upload')
def add(doc_id: str, files: list[UploadFile]):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(doc_id)

    # build documents
    pass


@router.delete('/delete')
def delete(knowledge_id: str, doc_id: str):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(knowledge_id)

    # delete chunks
    coll.delete(where={"doc_id": doc_id})

    # delete keyword
    # keyword_index = get_keyword_index(doc_id)

    # delete documents
    pass


@router.post('/update')
def update(knowledge_id: str, doc_id: str):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(knowledge_id)

    # update documents
    pass


@router.post('/keyword/add')
def add_keyword(knowledge_id: str, doc_id: str):

    pass


@router.delete('/keyword/delete')
def delete_keyword(knowledge_id: str, doc_id: str):

    pass


@router.post('/keyword/update')
def update_keyword(knowledge_id: str, doc_id: str):

    pass


def transform_keywords(keyword_index: KeywordTableIndex):
    id_keywords_map = {}
    for keyword, id_set in keyword_index.index_struct.table.items():
        id = id_set.pop()
        if id_keywords_map.get(id) is None:
            id_keywords_map[id] = []
        id_keywords_map[id].append(keyword)

    return id_keywords_map
