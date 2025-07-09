from typing import Any, Dict, List, Optional
from fastapi import APIRouter
from pydantic import BaseModel
from sqlmodel import Session, select

from backend.config.configure import Configure
from backend.server.models import DataChatStore


class Block(BaseModel):
    type: str = "block_type"
    text: str


class ChatContent(BaseModel):
    role: str
    additional_kwargs: Dict[str, Any] = {}
    blocks: List[Block]


class Chat(BaseModel):
    id: str
    content: ChatContent
    format: str = 'aui/v0'
    parent_id: Optional[str] = None


router = APIRouter(prefix="/v1", tags=["v1"])


@router.get("/threads/{thread_id}/messages")
def list_message(thread_id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(DataChatStore).where(DataChatStore.key == thread_id)
        chat_history = session.exec(stmt).all()
        messages = []
        last_message = None
        if chat_history is not None:
            for chat_store in chat_history:
                value = chat_store.value
                content = ChatContent.model_validate(value)
                message = Chat(id=str(chat_store.id), content=content)
                if last_message is not None:
                    message.parent_id = last_message.id
                last_message = message
                messages.append(message)
            return {"code": 200, "data": messages, "msg": "success", "count": len(messages)}
        else:
            return {"code": 200, "data": [], "msg": "not found", "count": 0}


@router.post("/threads/{thread_id}/messages")
def empty_create(message: dict):
    return {"status": "message created", "message": message}
