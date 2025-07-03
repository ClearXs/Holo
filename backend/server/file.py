import base64
from pathlib import Path
from fastapi import APIRouter, HTTPException, UploadFile
from fastapi.responses import FileResponse

from backend.config.configure import Configure
from backend.server.types import R
from backend.util.util import write_file

router = APIRouter(prefix="/file", tags=["file"])


@router.post("/upload", response_model=R[list[str]])
async def upload(files: list[UploadFile]):
    file_paths = []
    for file in files:
        filepath = await write_file(file, data_dir=Configure.data_dir)
        file_paths.append(filepath)

    return R(code=200, msg="success", data=file_paths)


@router.get("/download")
def download(path: str):
    file_path = Path(path)
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=500, detail="File not found")
    return FileResponse(
        path=file_path,
        filename=file_path.name,
        media_type="application/octet-stream",
    )


@router.get("/download_image")
def download_image(path: str):
    file_path = Path(path)
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=500, detail="File not found")

    # 读取文件并转换为 Base64
    with open(file_path, "rb") as f:
        encoded_string = base64.b64encode(f.read()).decode("utf-8")

    # 返回 Base64 数据
    return R(code=200, msg="success", data=f"data:image/{file_path.suffix[1:]};base64,{encoded_string}")
