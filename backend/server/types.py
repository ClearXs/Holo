from dataclasses import dataclass
from typing import Generic, List, Optional, TypeVar, TypedDict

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


class Chunk(TypedDict):
    id: str
    metadata: dict
    document: str
    keywords: List[str]
