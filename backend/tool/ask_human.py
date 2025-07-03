from typing import Any
from backend.llms.types import Tool


class AskHumanTool(Tool):
    name: str = "ask human"
    description: str = "Ask a human for input or clarification."
    parameters: dict[str, str] = {
        "type": "object",
        "properties": {
            "question": {
                "type": "string",
                "description": "The question or request for clarification to ask the human.",
            },
        },
        "required": ["question"],
    }

    def __init__(self):
        super().__init__(self.name, self.description, self.parameters)

    async def exec(self, question: str, **kwargs: Any) -> str:
        pass

    def to_nl_des(self):
        return super().to_nl_des()
