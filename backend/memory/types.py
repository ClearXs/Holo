import abc
from typing import List, Optional

from backend.llms.types import Message


class Memory(abc.ABC):

    @abc.abstractmethod
    async def push(self, id: str, messages: List[Message]) -> None:
        raise NotImplementedError("Subclass implementation.")

    @abc.abstractmethod
    async def top(self, id: str, n: int = -1, exclude_role: Optional[str] = None) -> List[Message]:
        raise NotImplementedError("Subclass implementation.")

    @abc.abstractmethod
    async def clear(self, id: str) -> None:
        raise NotImplementedError("Subclass implementation.")

    async def contains_system_prompt(self, id: str) -> bool:
        messages = await self.top(id=id, n=5)
        if len(messages) == 0:
            return False
        return any(message.role == "system" for message in messages)
