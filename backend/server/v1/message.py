import uuid
from fastapi import APIRouter
from sqlmodel import Session, select

from backend.config.configure import Configure
from backend.server.models import DataChatStore


router = APIRouter(prefix="/v1", tags=["v1"])


@router.get("/threads/{thread_id}/messages")
def list_message(thread_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(DataChatStore).where(DataChatStore.key == thread_id)
        chat_store = session.exec(stmt).first()
        if chat_store is not None:
            value = chat_store.value
            messages = []
            last_message = None
            for row in value:
                message = {"id": str(uuid.uuid4()), "content": {"role": row.get('role'), "content": [{"type": block.get(
                    "block_type"), "text": block.get("text")} for block in row.get("blocks")]}, "format": "aui/v0", "parent_id": None}
                if last_message is not None:
                    message["parent_id"] = last_message["id"]
                last_message = message
                messages.append(message)
            messages.reverse()
            return {"code": 200, "data": messages, "msg": "success", "count": len(messages)}
        else:
            return {"code": 200, "data": [], "msg": "not found", "count": 0}


@router.post("/threads/{thread_id}/messages")
def empty_create(message: dict):
    return {"status": "message created", "message": message}
