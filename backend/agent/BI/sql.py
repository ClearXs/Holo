import json
from typing import Optional
import uuid
from backend.agent.base import BaseAgent
from backend.agent.types import Dependency,  Task
from backend.memory.file_memory import FileMemory
from backend.memory.types import Memory
from backend.tool.nl2sql import NLToSQL
from backend.util.printer import Printer, StdioPrinter


class SQLAgent(BaseAgent):

    name: str = "SQL"
    description: str = "A focus on Natural language To SQL agent."

    def __init__(self,
                 llm,
                 memory: Memory = FileMemory(domain="browser"),
                 printer: Printer = StdioPrinter()):
        super().__init__(llm, memory, self.name, self.description, printer=printer)
        self.prompt = self.get_prompt('sql.md')
        self.nl2sql_tool = NLToSQL()

    async def do_process(self,
                         task: Task | str,
                         dependency: Optional[Dependency] = None,
                         controlled: Optional[bool] = False,
                         **kwargs):

        if isinstance(task, str):
            goal = task
            id = str(uuid.uuid4())
        else:
            id = task.id
            goal = task.goal

        self.watch_on(id)

        system_prompt = self.prompt
        user_message = f"Task goal: {goal}"

        (contents, _, tool_calls) = await self.chat_with_prompt(id=id,
                                                                system_prompt=system_prompt,
                                                                user_message=user_message,
                                                                controlled=controlled,
                                                                dependency=dependency,
                                                                tools=[self.nl2sql_tool])
        result = None

        if len(tool_calls) == 0:
            message = f"SQL Agent not choose nl2sql tool handle task goal {goal}."

            self.completion(key=id, result=None)

            if len(contents) > 0:
                message += f"""
                    Error Cause: {contents[0]} 
                """
            raise ValueError(message)

        tool = tool_calls[0]

        function = tool.function

        if function.name == self.nl2sql_tool.name:
            args = json.loads(function.arguments)

            self.printer.tool_choose(self.name, self.nl2sql_tool)

            result = await self.nl2sql_tool.exec(**args)

        self.completion(key=id, result=result)

        return result
