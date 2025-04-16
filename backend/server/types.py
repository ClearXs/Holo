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
    op: str


@dataclass
class Sort:
    id: str
    desc: bool


class Chunk(BaseModel):
    id: str
    metadata: Dict[str, Any]
    document: str
    embedding: Optional[List[float]]


class SimilarityChunk(Chunk):
    similarity: Optional[float]
