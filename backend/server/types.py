from dataclasses import dataclass
from typing import Any, Dict, Generic, List, Optional, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


@dataclass
class R(Generic[T]):
    code: int
    msg: Optional[str]
    data: T


@dataclass
class Page(Generic[T]):
    page: int
    page_size: int
    total: int
    data: list[T]


@dataclass
class Filter:
    id: str
    value: Any


@dataclass
class Sort:
    id: str
    desc: bool


class Chunk(BaseModel):
    id: str
    metadata: Dict[str, Any]
    document: str
    embedding: Optional[List[float]] = None


class SimilarityChunk(Chunk):
    similarity: Optional[float]


class ThreadCreate(BaseModel):
    title: Optional[str] = None
    last_message_at: str
    metadata: Optional[Dict[str, Any]] = None


class ThreadUpdate(BaseModel):
    title: Optional[str] = None
    last_message_at: Optional[str] = None
    metadata: Optional[Dict[str, Any]] = None
    is_archived: Optional[bool] = None

# 添加请求体模型


class GraphSchemaExtractionRequest(BaseModel):
    extraction_prompt: str


class ExtractionFileContent(BaseModel):
    name: str
    summary: str
    content: str


class ModelInfo(BaseModel):
    name: str
    description: Optional[str] = None
    vendor: Optional[str]
    tags: List[str] = []


class VendorInfo(BaseModel):
    name: str
    icon: Optional[str] = None
    base_url: Optional[str] = None
    api_key: Optional[str] = None
    models: List[ModelInfo] = []
