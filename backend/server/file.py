import base64
import datetime
from pathlib import Path
import pathlib
from fastapi import APIRouter, HTTPException, UploadFile
from fastapi.responses import FileResponse

from backend.configure import Configure
from backend.server.types import R

router = APIRouter(prefix="/file", tags=["file"])


@router.post("/upload", response_model=R[list[str]])
async def upload(files: list[UploadFile]):
    """Upload files and return their paths."""

    today = datetime.datetime.now()
    format_today = today.strftime("%Y-%m-%d")

    base_upload_dir = pathlib.Path(Configure.data_dir).joinpath(
        "upload").joinpath(format_today)
    if base_upload_dir.exists() is False:
        base_upload_dir.mkdir(parents=True, exist_ok=True)

    file_paths = []
    for file in files:
        file_path = base_upload_dir.joinpath(file.filename)
        data = await file.read()
        with open(file_path, "wb") as f:
            f.write(data)
        file_paths.append(file_path.absolute())

    return R(code=200, msg="success", data=file_paths)


@router.get("/download")
def download(path: str):
    file_path = Path(path)
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")
    return FileResponse(
        path=file_path,
        filename=file_path.name,
        media_type="application/octet-stream",
    )


@router.get("/download_image")
def download_image(path: str):
    file_path = Path(path)
    if not file_path.exists() or not file_path.is_file():
        raise HTTPException(status_code=404, detail="File not found")

    # 读取文件并转换为 Base64
    with open(file_path, "rb") as f:
        encoded_string = base64.b64encode(f.read()).decode("utf-8")

    # 返回 Base64 数据
    return R(code=200, msg="success", data=f"data:image/{file_path.suffix[1:]};base64,{encoded_string}")
