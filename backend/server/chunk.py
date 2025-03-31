from fastapi import APIRouter


router = APIRouter(prefix="/chunk", tags=["chunk"])


@router.get('/list')
def lists(doc_id: str):
    """
        List all chunks
        """
    return {"message": "List all chunks"}


@router.get('/retrieval')
def retrieval(doc_id: str, question: str):
    """
    Retrieval chunks
    """
    return {"message": "Retrieval chunks"}


@router.get('/evaluation')
def evaluation(doc_id: str, question: str):
    """
    Evaluation chunks
    """
    return {"message": "Evaluation chunks"}
