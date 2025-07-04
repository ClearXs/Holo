from enum import Enum
import json
from typing import List, Optional
import uuid

from pydantic import BaseModel

from backend.agent.base import BaseAgent,  Task
from backend.agent.types import Dependency
from backend.llms.llm import LLM
from backend.memory.file_memory import FileMemory
from backend.memory.types import Memory
from backend.sandbox.docker import DockerSandbox
from backend.tool.bash import BashTool
from backend.tool.file import FileTool
from backend.llms.types import Message
from backend.util.printer import Printer, StdioPrinter


class Step(Enum):
    ANALYZE_PLAN = "Analyze and Plan"
    IMPLEMENT_SOLUTION = "Implement and Test"
    REVIEW = "Review"

    @classmethod
    def get_next_step(cls, current_step: 'Step') -> Optional['Step']:
        steps_order = list(cls)
        try:
            current_index = steps_order.index(current_step)
            if current_index < len(steps_order) - 1:
                return steps_order[current_index + 1]
            return None
        except ValueError:
            return None

    @property
    def next(self) -> Optional['Step']:
        return Step.get_next_step(self)


class StepToolChoice(BaseModel):
    name: str
    arguments: str


class StepContent(BaseModel):
    step: Step
    content: Optional[str] = None
    tools: List[StepToolChoice] = []
    error: Optional[str] = None
    terminate: Optional[bool] = False


class CoderAgent(BaseAgent):

    name: str = "Coder"
    description: str = "A professional software engineer proficient in python, bash, C and golang. Can be complete Analyze Requirements, Analyze and Plan, Implement and Test, and Review. and use file tool, bash tool."
    file_tool: FileTool
    bash_tool: BashTool

    def __init__(self,
                 llm: LLM,
                 memory: Memory = FileMemory(domain="coder")):
        super().__init__(llm=llm,
                         name=self.name,
                         description=self.description,
                         memory=memory)
        self.prompt = self.get_prompt("coder.md")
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

        system_prompt = self._get_system_description_prompt(system_prompt)

        if controlled:
            system_prompt = self._add_extra_important_system_prompt(
                system_prompt)

        system_message = Message(role='system', content=system_prompt)

        step: Optional[StepContent] = None
        tool_situation = ""

        while step is None or step.step != Step.REVIEW:

            if self._is_termination_from_kwargs(**kwargs):
                return

            if step is None:

                description = self._get_current_step_description(goal)

                if controlled:
                    description = self._add_user_message_from_dependencies(
                        description, dependency)

                user_message = Message.human(description)

                messages = []

                if not await self.memory.contains_system_prompt(id=id):
                    messages.append(system_message)

                messages.append(user_message)

                (contents, _, _) = await self.chat(id=id, messages=messages)

            else:

                description = self._get_current_step_description(
                    goal, step, tool_situation)

                if controlled:
                    description = self._add_user_message_from_dependencies(
                        description, dependency)

                printer.chat(
                    f"\n🤖 Coding Agent Process step: {step.step.value} \n {description}")

                messages = [Message.human(description)]

                (contents, _, _) = await self.chat(
                    id=id, messages=messages)

                tool_situation = ""

            content = contents[0]

            if content:
                content = content.replace("```json", '')
                content = content.replace("```", '')

                step = StepContent.model_validate_json(content)

            if step is not None and step.terminate is True:
                err_msg = f"🤖 Coding Agent Task goal {id} terminated by user: {step.error}"
                printer.error(err_msg)

                raise RuntimeError(err_msg)

            tools = step.tools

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
                    tool_situation += toll_use_message

                elif tool.name == self.bash_tool.name:
                    arguments = json.loads(tool.arguments)
                    command = arguments.get("command")

                    printer.tool_choose(
                        self.name, self.file_tool, **{"command": command})

                    toll_use_message = await self.bash_tool.exec_with_message(command=command, sandbox=sandbox)
                    tool_situation += toll_use_message

        self.completion(key=id, result=step.content)

        if clean_sandbox:
            await sandbox.exit()

    def _get_current_step_description(self, goal: str, step: Optional[StepContent] = None, tool_situation: Optional[str] = None):

        next_step = step.step.next if step is not None else None

        description = f"""
what should I do next to achieve the {goal}?

Now we are in the step: {step.step.value if step is not None else "None"}

Current Step Status: {tool_situation if tool_situation is not None else "None"}

Except Next Step: {next_step.value if next_step is not None else "None"}

"""
        return description
