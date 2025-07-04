import abc
from concurrent.futures import ThreadPoolExecutor
from queue import Queue
import threading
from typing import Any, Dict, List, Optional
from pydantic import BaseModel
from typing_extensions import Literal

from backend.agent.types import TaskResult, TaskStep
from backend.llms.types import Tool
from backend.util import logger
from backend.util.see import GenEvent


PRINT_DELAY = 0.0001  # Default delay for printing characters in the stream

PrintType = Literal['tool_choose', 'think', 'error',
                    'chat', 'search', 'browser', 'process', 'other']


class PrintMessage(BaseModel):
    message: str
    print_type: PrintType
    agent: Optional[str] = None
    kwds: Dict[str, Any] = {}


class Printer(abc.ABC):

    lock = threading.Lock()

    def tool_choose(self, agent: str, tool: Tool | str, **kwds):
        with self.lock:
            print("\n")

            command = ""
            if len(kwds) > 0:
                for k, v in kwds.items():
                    if v:
                        command += f" {k}: {v}"

            message = f"'{tool.name if isinstance(tool, Tool) else tool}'"

            if command:
                message += f"{command}"

            self.do_print(message, print_type='tool_choose',
                          delay=PRINT_DELAY, agent=agent, **kwds)
            self.complete()

    def task_situation(self, key: str, goal: str, tasks: List[TaskStep], task_results: Dict[str, TaskResult]):
        with self.lock:
            message = f"""
Plan running (key: {key}) ⏱️:

You goal 🎯: {goal}
            """
            task_status_message = self._get_task_status(tasks, task_results)

            message += task_status_message

            self.achat(message, delay=PRINT_DELAY)
            self.complete()

    def plan_revise(self, goal: str, tasks: List[TaskStep], task_results: Dict[str, TaskResult]):
        with self.lock:
            print("\n")

            message = f"""
Plan Revise 🧷:

You goal 🎯: {goal}
            """
            task_status_message = self._get_task_status(tasks, task_results)

            message += task_status_message

            self.achat(message, delay=PRINT_DELAY)
            self.complete()

    def _get_task_status(self, tasks: List[TaskStep], task_results: Dict[str, TaskResult]):
        message = ""
        for task in tasks:
            task_status = f"🤖 " + task.agent + " process task: " + task.task

            if task.id in task_results:
                result = task_results[task.id]
                task_status += f" {' ✅' if result.status == 'completed' else ' ❌'}"
            else:
                task_status += " ▶️"

            message += f"\n {task_status}"

        return message

    def process(self, goal: str, agent: str, ):
        with self.lock:
            print("\n")
            message = f" {goal} ⏸️"
            self.do_print(message, print_type='process',
                          delay=PRINT_DELAY, agent=agent)
            self.complete()

    def browser(self,  content: str, agent: Optional[None] = None):
        with self.lock:
            self.do_print(message=content, print_type='browser',
                          delay=PRINT_DELAY, agent=agent)
            self.complete()

    def search(self, content: str, agent: Optional[None] = None):
        with self.lock:
            self.do_print(content,
                          print_type='search', delay=PRINT_DELAY, agent=agent)
            self.complete()

    def error(self, error: str):
        with self.lock:
            self.do_print(error, print_type='error', delay=PRINT_DELAY)
            self.complete()

    def think(self, content: str, agent: Optional[None] = None):
        with self.lock:
            print("\n")
            self.do_print(content, print_type='think',
                          delay=PRINT_DELAY, agent=agent)
            self.complete()

    def chat(self, content: str):
        with self.lock:
            print("\n")
            self.do_print(content, print_type='chat', delay=PRINT_DELAY)
            self.complete()

    def achat(self, delta: str, delay: Optional[float] = None):
        """print chat stream content"""
        self.do_print(delta, print_type='other', delay=delay)

    @abc.abstractmethod
    def do_print(self,
                 message: str,
                 print_type: PrintType,
                 delay: Optional[float] = None,
                 agent: Optional[str] = None,
                 **kwds):
        raise NotImplementedError("subclass implement print method.")

    @abc.abstractmethod
    def complete(self):
        """complete that conversation"""
        raise NotImplementedError("subclass implement print method.")

    @abc.abstractmethod
    def accomplish(self):
        """accomplish printer"""
        raise NotImplementedError("subclass implementation accomplish method.")


class CLIPrinter(Printer):

    executor = ThreadPoolExecutor(max_workers=1)

    def do_print(self,
                 message: str,
                 print_type: PrintType,
                 delay: Optional[float] = None,
                 agent: Optional[str] = None,
                 **kwds):
        new_message = message
        precedence_msg = ""

        if agent:
            precedence_msg += f"🤖 {agent} "

        type_msg = ""
        if print_type == 'browser':
            type_msg = "🧭 using browser: "
        elif print_type == 'chat':
            type_msg = "💬 chat: "
        elif print_type == 'error':
            type_msg = '❌ error: '
        elif print_type == 'think':
            type_msg = '🤔 thinking: '
        elif print_type == 'search':
            type_msg = '🌐 web search: '
        elif print_type == 'tool_choose':
            type_msg = '🔧 tool choose: '
        elif print_type == 'process':
            type_msg = '🚀 process: '

        if type_msg:
            precedence_msg = precedence_msg + f"{type_msg} "

        if precedence_msg:
            new_message = precedence_msg + new_message

        try:
            self.executor.submit(print, new_message)
        except Exception as e:
            logger.error("cli printer executor already shutdown.")

    def complete(self):
        pass

    def accomplish(self):
        self.executor.shutdown()


class StdioPrinter(Printer):

    def do_print(self,
                 message: str,
                 print_type: PrintType,
                 delay: Optional[float] = None,
                 agent: Optional[str] = None,
                 **kwds):
        pass

    def complete(self):
        pass

    def accomplish(self):
        pass


class StreamPrinter(Printer):

    is_complete: bool = False
    queue = Queue()

    def do_print(self,
                 message: str,
                 print_type: PrintType,
                 delay: Optional[float] = None,
                 agent: Optional[str] = None,
                 **kwds):
        if self.is_complete:
            logger.error("printer already closed.")
            return

        print_message = PrintMessage(
            message=message, print_type=print_type, agent=agent, kwds=kwds)
        self.queue.put(print_message.model_dump_json(indent=2))

    def complete(self):
        pass

    def accomplish(self):
        with self.lock:
            self.is_complete = True

    async def gen(self):
        while not self.is_complete:
            message = self.queue.get()
            if message is not None:
                print_type = PrintMessage.model_validate_json(
                    message).print_type
                if print_type == 'error':
                    yield GenEvent.ERROR(message)
                else:
                    yield GenEvent.MESSAGE(message)


class FusionPrinter(Printer):

    printers: List[Printer] = []

    def __init__(self, printers: List[Printer] = []):
        super().__init__()
        self.printers = printers

    def do_print(self,
                 message: str,
                 print_type: PrintType,
                 delay: Optional[float] = None,
                 agent: Optional[str] = None,
                 **kwds):
        for printer in self.printers:
            printer.do_print(
                message=message, print_type=print_type, delay=delay, agent=agent, **kwds)

    def complete(self):
        for printer in self.printers:
            printer.complete()

    def accomplish(self):
        for printer in self.printers:
            printer.accomplish()
