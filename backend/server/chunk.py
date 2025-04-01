from fastapi import APIRouter

from backend.configure import Configure
from backend.server.types import R


router = APIRouter(prefix="/chunk", tags=["chunk"])


@router.get('/list')
def lists(doc_id: str):
    """
        List all chunks
        """
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(doc_id)
    r = coll.get()
    # keyword
    return R(code=200, msg="", data=r)


@router.post('/add')
def add(doc_id: str):
    chroma = Configure.vector_store.chroma
    coll = chroma.get_collection(doc_id)

    # build documents
    pass
