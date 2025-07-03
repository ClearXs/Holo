import abc
from typing import Any, Dict


class Sandbox(abc.ABC):

    @abc.abstractmethod
    async def run(self, *args, **kwargs):
        pass

    @abc.abstractmethod
    async def exec(self, command: str) -> Dict[str, Any]:
        """
        Execute a command in the sandbox environment.

        :param command: The command to execute.
        :return: {"exit_code": 0, "output": ""}
        """

        pass

    @abc.abstractmethod
    async def stat_file(self, path: str) -> bool:
        """
        Check if a file exists in the sandbox environment.
        """

        pass

    @abc.abstractmethod
    async def mk_file(self, path: str) -> bool:
        """
        Create a file in the sandbox environment.
        """

        pass

    @abc.abstractmethod
    async def read_file(self, path: str) -> bytes:
        pass

    @abc.abstractmethod
    async def write_file(self, path: str, content: bytes) -> bool:
        pass

    @abc.abstractmethod
    async def exit(self):
        pass
