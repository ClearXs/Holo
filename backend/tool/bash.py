from typing import Any, Dict
from backend.sandbox.sandbox import Sandbox
from backend.llms.types import Tool


class BashTool(Tool):
    name: str = "bash"
    description: str = "Execute bash commands in a sandbox environment."
    parameters: dict[str, str] = {
        "type": "object",
        "properties": {
            "command": {
                "type": "string",
                "description": "The bash command to execute.",
            },
        },
        "required": ["command"],
    }

    def __init__(self):
        super().__init__(self.name, self.description, self.parameters)

    async def exec(self,  sandbox: Sandbox, command: str, **kwargs: Any) -> Dict[str, Any]:
        return await sandbox.exec(command, **kwargs)

    async def exec_with_message(self, sandbox: Sandbox, command: str, **kwargs: Any):
        try:
            result = await self.exec(sandbox=sandbox, command=command, **kwargs)
            return f"\n✅ {self.name} tool executed successfully: {result.output}"
        except Exception as e:
            return f"\n❌ Error: {self.name} tool execution action {command} failed: {str(e)}"

    def to_nl_des(self):
        return """
Use the bash tool to run the program and check if the output matches the expected results.
    Example:

    1. bash(command="python3 sum.py")

tips: You should use project directory using file tool and bash tool as you root directory.

        """
