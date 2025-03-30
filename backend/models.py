
import uuid
from sqlmodel import Field, SQLModel

from backend.util import generate_datetime_now


class KnowledgeBase(SQLModel):
    name: str = Field(nullable=False)
    create_at: int = Field(
        default_factory=generate_datetime_now)


class Knowledge(KnowledgeBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class KnowledgePublic(KnowledgeBase):
    id: str


class DocumentBase(SQLModel):
    name: str = Field(nullable=False)
    create_at: int = Field(
        default_factory=generate_datetime_now)
    knowledge_id: uuid.UUID = Field(foreign_key="knowledge.id")
    status: str = Field(default='pending')
    chunk_params: str | None = Field(default=None)


class Document(DocumentBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class DocumentPublic(DocumentBase):
    id: str
