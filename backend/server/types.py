from dataclasses import dataclass
from typing import Any, Dict, Generic, List, Optional, TypeVar, TypedDict

from pydantic import BaseModel
from llama_index.core.vector_stores.types import VectorStoreQuery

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


class Chunk(BaseModel):
    id: str
    metadata: Dict[str, Any]
    document: str
    embedding: Optional[List[float]]


class SimilarityChunk(Chunk):
    similarity: Optional[float]


class VectorQuery(VectorStoreQuery):
    embeddings_model: str
    sub_ques_nums: int
    