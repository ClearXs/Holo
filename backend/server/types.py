
from dataclasses import dataclass
from typing import List, Optional, TypedDict


@dataclass
class R[T]:
    code: int
    msg: Optional[str]
    data: T


@dataclass
class Page[T]:
    page: int
    page_size: int
    total: int
    data: list[T]


class Chunk(TypedDict):
    id: str
    metadata: dict
    document: str
    keywords: List[str]
