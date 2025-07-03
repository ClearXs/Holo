import pathlib
from typing import List, Optional
from backend.util import logger
from backend.config.configure import Configure
from backend.memory.types import Memory
from backend.llms.types import Message


class FileMemory(Memory):

    def __init__(self, domain: str):
        super().__init__()

        data_dir = Configure.data_dir
        memory_path = pathlib.Path(data_dir).joinpath('memory')

        if memory_path.exists() is False:
            memory_path.mkdir(parents=True, exist_ok=True)

        self.memory_path = memory_path
        self.domain = domain

    async def push(self, id: str, messages: List[Message]) -> None:
        file_path = self.get_file_path(id=id)
        with open(file_path, 'a', encoding="UTF-8") as file:
            for message in messages:
                file.write(message.model_dump_json() + '\n')

    async def top(self, id: str, n: int = -1, exclude_role: Optional[str] = None) -> List[Message]:
        file_path = self.get_file_path(id=id)
        if file_path.exists() is False:
            logger.debug(f"file memory path {str(file_path)} not found.")
            return []

        messages = []

        with open(file_path, 'r', encoding="UTF-8") as file:
            if n == -1:
                messages = [Message.model_validate_json(
                    line.strip()) for line in file]
            else:
                for line in file:
                    if len(messages) >= n:
                        break
                    messages.append(Message.model_validate_json(line.strip()))

        if exclude_role is not None:
            def match_message(message):
                return message.role != exclude_role

            messages = list(filter(match_message, messages))

        return messages

    async def clear(self, id: str) -> None:
        file_path = self.get_file_path(id=id)
        if file_path.exists():
            file_path.unlink()

    def get_file_path(self, id: str):
        file_path = self.memory_path.joinpath(
            id).joinpath(f'{self.domain}.jsonl')
        if file_path.exists():
            return file_path
        else:
            file_path.parent.mkdir(parents=True, exist_ok=True)
            return file_path
