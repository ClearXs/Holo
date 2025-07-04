import json
from typing import List, Optional
import uuid

from pydantic import BaseModel
from backend.agent.base import BaseAgent
from backend.agent.types import Dependency, Task
from backend.llms.llm import LLM
from backend.memory.file_memory import FileMemory
from backend.memory.types import Memory
from backend.sandbox.docker import DockerSandbox
from backend.tool.browser import BrowserTool
from backend.tool.file import FileTool
from backend.llms.types import Message, ToolChoice
from backend.util.printer import Printer, StdioPrinter


class ReporterTaskResult(BaseModel):
    terminate: bool
    error: str
    tools: List[ToolChoice]
    think: str
    result: str


class ReporterAgent(BaseAgent):

    name: str = "Reporter"
    description: str = "A professional report writer capable of producing high-quality reports in various domains, including Business Intelligence, Optometry, Geospatial analysis, and Research."

    def __init__(self,
                 llm: LLM,
                 memory: Memory = FileMemory(domain="reporter")):
        super().__init__(llm, memory, self.name, self.description)
        self.file_tool = FileTool()
        self.browser_tool = BrowserTool()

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

        domain = kwargs.get("domain", "")

        tools_description = "\n".join(
            [self.file_tool.to_nl_des(), self.browser_tool.to_nl_des()])

        system_prompt = self.get_prompt(
            'reporter.md', {"domain": domain, "tools": tools_description})

        system_prompt = self._get_system_description_prompt(system_prompt)

        reporter_result: ReporterTaskResult = None

        while reporter_result is None or not reporter_result.terminate:

            if self._is_termination_from_kwargs(**kwargs):
                return

            user_message = f"Task goal: {goal}"

            r = ""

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
                reporter_result = ReporterTaskResult.model_validate_json(
                    content)

            if reporter_result.terminate:
                break

            think = reporter_result.think

            if think:
                printer.think(self.name, think)

            tools = reporter_result.tools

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

        if reporter_result.error:
            self.completion(key=id, result=reporter_result.error)
        else:
            self.completion(key=id, result=reporter_result.result)

        if clean_sandbox:
            await sandbox.exit()
