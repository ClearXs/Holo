
from dataclasses import dataclass
from typing import Optional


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
