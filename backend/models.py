
from dataclasses import dataclass
from typing import Literal, Optional, TypedDict
import uuid
from sqlmodel import JSON, Column, Field, SQLModel

from backend.util import generate_datetime_now

chunk_method_type = Literal['picture', 'genera', 'audio',
                            'video', ]

splitter_type = Literal['sentence', 'token']


class ChunkParams(TypedDict):
    chunk_size: int
    chunk_overlap: int
    splitter: splitter_type
    separator: Optional[str]
    chunk_method: chunk_method_type
    model: str
    prompt: Optional[str]


class KnowledgeBase(SQLModel):
    name: str = Field(nullable=False)
    description: str = Field(nullable=False)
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
    chunk_params: ChunkParams | None = Field(
        default=None, sa_column=Column(JSON))


class Document(DocumentBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)


class DocumentAddPublic(TypedDict):
    name:str
    knowledge_id:str

class DocumentUpdatePublic(TypedDict):
    id: str
    name: str
    knowledge_id: str
    status: Optional[str] = None

class DocumentPublic(DocumentBase):
    id: str
