from datetime import datetime
import json
import pathlib
import shutil
from typing import List
import uuid

from fastapi import UploadFile
from sqlmodel import Session, select
from backend.configure import Configure
from backend.llm.util import get_model, is_document
from backend.models import Knowledge

from llama_index.core import SimpleDirectoryReader
from llama_index.core.base.llms.types import ChatMessage, MessageRole


async def extraction_json_schema(knowledge_id: str, extraction_prompt: str, files: List[UploadFile]):
    # read files
    for temp_file in files:
        if is_document(temp_file.filename):
            temp_path = await _write_temp_file(temp_file)

    documents = SimpleDirectoryReader(temp_path.parent).load_data()

    # remove temp files
    shutil.rmtree(temp_path.parent, ignore_errors=True)

    file_content = "".join([doc.get_content() for doc in documents])

    with Session(Configure.database.engine) as session:
        stmt = select(Knowledge).where(Knowledge.id == uuid.UUID(knowledge_id))
        knowledge = session.exec(stmt).one()
        settings = knowledge.settings
        model = settings.get(
            'model', 'gpt-4o') if settings else Configure.config.llm.model

        llm = get_model(model=model)

        res = llm.chat([ChatMessage(role=MessageRole.SYSTEM, content=extraction_prompt),
                        ChatMessage(role=MessageRole.USER, content=file_content)])
        content = res.message.content
        content = content.replace('```json', '')
        content = content.replace('```', '')

        return json.loads(content)


async def _write_temp_file(file: UploadFile):
    today = datetime.now()
    format_today = today.strftime("%Y-%m-%d")

    base_dir = pathlib.Path(Configure.data_dir).joinpath(
        "temp").joinpath(format_today)
    if base_dir.exists() is False:
        base_dir.mkdir(parents=True, exist_ok=True)

    file_path = base_dir.joinpath(file.filename)
    data = await file.read()
    with open(file_path, "wb") as f:
        f.write(data)
    return file_path.absolute()


async def do_graphify(episode_id: str):
    """
    Placeholder function for graphify operation.
    This function is intended to be implemented later.
    """
    pass
