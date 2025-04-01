from fastapi import APIRouter

from backend.configure import Configure
from backend.server.types import R


router = APIRouter(prefix="/chunk", tags=["chunk"])


@router.get('/list')
def lists(doc_id: str):
    chroma = Configure.vector_store.chroma
    try:
        coll = chroma.get_collection(doc_id)
    except Exception as e:
        return R(code=500, msg="failed", data=str(e))

    r = coll.get()

    return R(code=200, msg="", data=r)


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
