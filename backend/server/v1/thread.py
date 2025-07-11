from datetime import datetime
from fastapi import APIRouter
from sqlmodel import Session, col, select

from backend.config.configure import Configure
from backend.server.models import Thread
from backend.server.types import ThreadCreate, ThreadUpdate

router = APIRouter(prefix="/v1", tags=["v1"])


@router.get("/threads")
def list_thread(limit: int | None = None, is_archived: bool | None = None):
    with Session(Configure.database.engine) as session:
        stmt = select(Thread)
        if is_archived is not None:
            stmt = stmt.where(Thread.is_archived == is_archived)
        if limit is not None:
            stmt.limit(limit)

        stmt.order_by(col(Thread.create_by).desc())

        result = session.exec(stmt).all()

        return {"code": 200, "data": [{"title": r.title, "last_message_at": r.last_message_at, "id": r.id, "create_at": r.created_at, "is_archived": r.is_archived, "metadata": r.thread_metadata}
                for r in result], "msg": "success", "count": len(result)}


@router.post("/thread")
def add_thread(thread_create: ThreadCreate):
    with Session(Configure.database.engine) as session:
        thread = Thread(title=thread_create.title,
                        last_message_at=iso_to_timestamp(
                            thread_create.last_message_at),
                        thread_metadata=thread_create.metadata)
        session.add(thread)
        session.commit()
        session.refresh(thread)
        session.close()
        return {"code": 200, "data": {"thread_id": thread.id}, "msg": "success"}


@router.put('/thread/{id}')
def update_thread(id: str, thread_update: ThreadUpdate):
    with Session(Configure.database.engine) as session:
        stmt = select(Thread).where(Thread.id == id)
        db_thread = session.exec(stmt).first()
        if db_thread is None:
            return "thread not found"
        if thread_update.title is not None:
            db_thread.title = thread_update.title
        if thread_update.metadata is not None:
            db_thread.thread_metadata = thread_update.metadata
        if thread_update.is_archived is not None:
            db_thread.is_archived = thread_update.is_archived
        if thread_update.last_message_at is not None:
            db_thread.last_message_at = iso_to_timestamp(
                thread_update.last_message_at)

        session.add(db_thread)
        session.commit()
        session.refresh(db_thread)
        return {"code": 200, "data": True, "msg": "success"}


@router.delete('/thread/{id}')
def delete_thread(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Thread).where(Thread.id == id)
        result = session.exec(stmt).first()
        if result is None:
            return "thread not found"

        session.delete(result[0])
        session.commit()
        return {"code": 200, "data": True, "msg": "success"}


def iso_to_timestamp(iso: str) -> int:
    dt = datetime.fromisoformat(iso.replace("Z", "+00:00"))
    # 转换为 Unix 时间戳（秒级）
    timestamp_seconds = dt.timestamp()
    return timestamp_seconds
