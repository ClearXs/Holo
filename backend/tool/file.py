from typing import Any, Literal, Optional
from backend.sandbox.sandbox import Sandbox
from backend.llms.types import Tool


FILE_TOOL_DESCRIPTION = """
This tool allows you to perform file operations in a sandbox environment.
You can create, read, write, and check the existence of files in the sandbox.
"""


class FileTool(Tool):
    name: str = "file"
    description: str = FILE_TOOL_DESCRIPTION
    parameters: dict[str, str] = {
        "type": "object",
        "properties": {
            "action": {
                "type": "string",
                "enum": [
                    "create",
                    "read",
                    "write",
                    "exists"
                ],
                "description": f"""
                        The file operation to perform. Supported operations:
                        1. 'create': Create a new file.
                        2. 'read': Read the content of a file.
                        3. 'write': Write content to a file.
                        4. 'exists': Check if a file exists.
                """,
            },
            "path": {
                "type": "string",
                "description": "The path of the file to operate on.",
            },
            "content": {
                "type": "string",
                "description": "The content to write to the file (required for 'write' command).",
            },
        },
        "required": ["action", "path"],
        "dependencies": {
            "create": ["path"],
            "read": ["path"],
            "write": ["path", "content"],
            "exists": ["path"]
        }
    }

    def __init__(self):
        super().__init__(self.name, self.description, self.parameters)

    async def exec(self,
                   sandbox: Sandbox,
                   action: Literal['create', 'read', 'write', 'exists'],
                   path: str,
                   content: str | None = None,
                   **kwargs: Any) -> Any:
        if action == "create":
            return await sandbox.mk_file(path)
        elif action == "read":
            return await sandbox.read_file(path)
        elif action == "write":
            if content is None:
                raise ValueError(
                    "Content must be provided for 'write' command.")
            return await sandbox.write_file(path, content.encode())
        elif action == "exists":
            return await sandbox.stat_file(path)
        else:
            raise ValueError(f"Unsupported action: {action}")

    async def exec_with_message(self,
                                sandbox: Sandbox,
                                action: Literal['create', 'read', 'write', 'exists'],
                                path: str,
                                content: Optional[str] = None,
                                **kwargs: Any) -> str:
        try:
            result = await self.exec(sandbox=sandbox, action=action,
                                     path=path, content=content, **kwargs)
            message = f"\n✅ {self.name} tool {action} {path} successfully"

            if action == "read":
                message += f": {result.decode('utf-8')}"
            return message
        except Exception as e:
            return f"\n❌ Error: {self.name} tool {action} {path} failed: {str(e)}"

    def to_nl_des(self):
        return """
**file tool**:
You can use the file tool to save files for the following purposes:
    1. Analyzing requirements in a .md (Markdown) document.
    2. Planning the solution in a .md document.
    3. Implementing the solution in a programming file.
    4. Creating test case files.
    5. Documenting the methodology in relevant files.
    6. Presenting the results in a .md or report file.

    Example: 

    1. create file : File(action="create", path="{project_directory}/Analyzing requirements.md") 
    2. write file: File(action="write", path="{project_directory}/Analyzing requirements.md", content="Objecti...")
    3. read file: File(action="read", path="{project_directory}/Analyzing requirements.md")
    4.  exist file: File(action="exist", path="{project_directory}/Analyzing requirements.md")
        """
