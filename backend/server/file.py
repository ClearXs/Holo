
from fastapi import APIRouter, UploadFile


router = APIRouter("/file")


@router.post('/upload')
def upload(file: UploadFile):
    pass
