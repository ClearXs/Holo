import json
from typing import List, Optional
import uuid

from pydantic import BaseModel
from backend.agent.base import BaseAgent, Task
from backend.agent.types import Dependency
from backend.llms.llm import LLM
from backend.memory.file_memory import FileMemory
from backend.memory.types import Memory
from backend.sandbox.docker import DockerSandbox
from backend.tool.bash import BashTool
from backend.tool.file import FileTool
from backend.llms.types import Message, ToolChoice
from backend.util.printer import Printer, StdioPrinter


class FileTaskResult(BaseModel):
    terminate: bool
    error: str
    tools: List[ToolChoice]
    think: str
    result: str


class FileAgent(BaseAgent):
    name: str = "File"
    description: str = "An agent for finding, reading or operating with files."

    file_tool: FileTool
    bash_tool: BashTool

    def __init__(self,
                 llm: LLM,
                 memory: Memory = FileMemory(domain="file")):
        super().__init__(llm=llm,
                         memory=memory,
                         name=self.name,
                         description=self.description)
        self.prompt = self.get_prompt("file.md")
        self.file_tool = FileTool()
        self.bash_tool = BashTool()

    async def do_process(self,
                         task: Task | str,
                         dependency: Optional[Dependency] = None,
                         controlled: Optional[bool] = False,
                         printer: Printer = StdioPrinter(),
                         **kwargs):

        if isinstance(task, str):
            goal = task
            id = str(uuid.uuid4())
        else:
            id = task.id
            goal = task.goal

        self.watch_on(key=id)

        sandbox = kwargs.get("sandbox", None)
        clean_sandbox = False

        if sandbox is None:
            sandbox = DockerSandbox(id=id)
            clean_sandbox = True
            await sandbox.run()

        system_prompt = self.prompt

        r = ""

        file_result: FileTaskResult = None

        while file_result is None or not file_result.terminate:

            if self._is_termination_from_kwargs(**kwargs):
                return

            user_message = f"Task goal: {goal}"

            if r:
                user_message += f"""
                    ## Tools use situation:
                    {r}
                """

            (contents, _, _) = await self.chat_with_prompt(id=id,
                                                           system_prompt=system_prompt,
                                                           user_message=user_message,
                                                           controlled=controlled,
                                                           dependency=dependency,
                                                           stream=False)

            content = contents[0]

            if content:
                content = content.replace('```json', '')
                content = content.replace('```', '')
                file_result = FileTaskResult.model_validate_json(content)

            if file_result.terminate:
                break

            think = file_result.think

            if think:
                printer.think(self.name, think)

            tools = file_result.tools

            tool_messages = [Message.tool(tool_call_id=str(uuid.uuid1()), name=tool.name,
                                          content=tool.arguments) for tool in tools]

            await self.memory.push(id=id, messages=tool_messages)

            for tool in tools:
                if tool.name == self.file_tool.name:
                    arguments = json.loads(tool.arguments)
                    action = arguments.get("action")
                    path = arguments.get("path")
                    file_content = arguments.get("content", None)

                    printer.tool_choose(
                        self.name, self.file_tool, **{"action": action, "path": path})

                    toll_use_message = await self.file_tool.exec_with_message(
                        action=action, path=path, content=file_content, sandbox=sandbox)
                    r += toll_use_message
                elif tool.name == self.bash_tool.name:
                    arguments = json.loads(tool.arguments)
                    command = arguments.get("command")

                    printer.tool_choose(
                        self.name, self.file_tool, **{"command": command})

                    toll_use_message = await self.bash_tool.exec_with_message(
                        action=action, path=path, content=file_content, sandbox=sandbox)
                    r += toll_use_message

        if file_result.error:
            self.completion(key=id, result=file_result.error)
        else:
            self.completion(key=id, result=file_result.result)

        if clean_sandbox:
            await sandbox.exit()
