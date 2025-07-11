from datetime import datetime, timezone
import pathlib

from fastapi import UploadFile


def generate_datetime_now():
    now = datetime.now(timezone.utc)
    return int(now.timestamp() * 1000)


async def write_file(file: UploadFile, data_dir: str):
    today = datetime.now()
    format_today = today.strftime("%Y-%m-%d")

    base_upload_dir = pathlib.Path(data_dir).joinpath(
        "upload").joinpath(format_today)
    if base_upload_dir.exists() is False:
        base_upload_dir.mkdir(parents=True, exist_ok=True)

    file_path = base_upload_dir.joinpath(file.filename)
    data = await file.read()
    with open(file_path, "wb") as f:
        f.write(data)
    return file_path.absolute()
