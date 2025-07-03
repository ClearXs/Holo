import abc
from backend.util import logger
from pydantic import BaseModel
from typing import Any, Dict, Literal, Optional
from typing import TypedDict


class ModelOptions(TypedDict):
    temperature: float
    max_tokens: int


class ChatStoreOptions(TypedDict):
    token_limit: int


tool_function = Literal['function']


class ToolChoice(BaseModel):
    name: str
    arguments: str


class Tool(abc.ABC):
    name: str
    description: str
    # json schema
    parameters: dict[str, Any] | None = None

    def __init__(self, name: str, description: str, parameters: dict[str, Any] | None = None):
        self.name = name
        self.description = description
        self.parameters = parameters

    @abc.abstractmethod
    async def exec(self, **kwargs: Any) -> Any:
        """
        Execute the tool with the given parameters.
        This method should be implemented by subclasses.
        """
        raise NotImplementedError("Subclass Implementation.")

    @abc.abstractmethod
    def to_nl_des(self) -> str:
        raise NotImplementedError("Subclass Implementation.")

    async def exec_with_message(self, **kwargs: Any):
        try:
            result = await self.exec(**kwargs)
            return f"\n✅ {self.name} tool executed successfully: {result}"
        except Exception as e:
            logger.exception(f"Error executing {self.name} tool: {str(e)}")
            return f"\n❌ Error: {self.name} tool execution failed: {str(e)}"

    def to_param(self) -> Dict[str, Any]:
        return {
            'type': 'function',
            'function': {
                    "name": self.name,
                    "description": self.description,
                    "parameters": self.parameters
            }
        }


class Message(BaseModel):
    role: Literal['user', 'assistant', 'system', 'tool']
    content: Optional[str] = None
    name: Optional[str] = None
    tool_call_id: Optional[str] = None

    @staticmethod
    def human(content: str):
        return Message(role="user", content=content)

    @staticmethod
    def system(content: str):
        return Message(role="system", content=content)

    @staticmethod
    def assistant(content: str):
        return Message(role="assistant", content=content)

    @staticmethod
    def tool(tool_call_id: str, name: str, content: str):
        return Message(role='tool', tool_call_id=tool_call_id, name=name, content=content)


class ToolCallFunction(BaseModel):
    name: str
    description: str
    arguments: str | None = None


class ToolCall(BaseModel):
    id: str
    type: tool_function
    function: ToolCallFunction
