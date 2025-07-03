import abc
import threading
from typing import Dict, List, Optional

from backend.agent.types import TaskResult, TaskStep
from backend.llms.types import Tool
from backend.util import logger


PRINT_DELAY = 0.000001  # Default delay for printing characters in the stream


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

            message = f"🤖 {agent} 🔧 tool choose: '{tool.name if isinstance(tool, Tool) else tool}'"

            if command:
                message += f"{command}"

            self.achat(message, delay=PRINT_DELAY)
            self.complete()

    def task_situation(self, key: str, goal: str, tasks: List[TaskStep], task_results: Dict[str, TaskResult]):
        with self.lock:
            print("\n")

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

    def process(self, agent: str, goal: str):
        with self.lock:
            print("\n")
            message = f"""
Agent Process: 
🤖 {agent}: {goal} ⏸️ 
            """
            self.achat(message, delay=PRINT_DELAY)
            self.complete()

    def browsing(self, content: str):
        pass

    def search(self, content: str):
        with self.lock:
            print("\n")
            self.achat(f"🌐 search: {content}", delay=PRINT_DELAY)
            self.complete()

    def error(self, error: str):
        with self.lock:
            print("\n")
            self.achat(f"Agent Process Error ❌ :\n {error}")
            self.complete()

    def think(self, agent: str, content: str):
        with self.lock:
            print("\n")
            self.achat(f"🤔 {agent} thinking: {content}", delay=PRINT_DELAY)
            self.complete()

    def chat_reason(self, reason: str):
        with self.lock:
            print("\n")
            self.achat(reason, delay=PRINT_DELAY)
            self.complete()

    def chat_content(self, content: str):
        with self.lock:
            print("\n")
            self.achat(content, delay=PRINT_DELAY)
            self.complete()

    def achat(self, delta: str, delay: Optional[float] = None):
        """print chat stream content"""
        self.do_print(delta, delay)

    @abc.abstractmethod
    def do_print(self, message: str, delay: Optional[float] = None):
        raise NotImplementedError("subclass implement print method")

    @abc.abstractmethod
    def complete(self):
        raise NotImplementedError("subclass implement print method")


class CommandPrinter(Printer):

    class StreamPrinter(Printer):

        last_index: int = 0

        def do_print(self, message, delay):

            delta = message

            if delta.startswith('<think>'):
                delta = delta.replace('<think>', '🤔')

            if '</think>' in delta:
                delta = delta.replace('</think>', '')

            new_part = delta[self.last_index:]
            self.last_index = len(delta)

            for char in new_part:
                print(char, end='', flush=True)
                # if delay is not None:
                #     time.sleep(delay)

        def complete(self):
            self.last_index = 0

    stream_printer = StreamPrinter()

    def achat(self, delta, delay=None):
        self.stream_printer.achat(delta, delay)

    def do_print(self, message, delay=None):
        print(message, end="", flush=True)

    def complete(self):
        self.stream_printer.complete()


class StdioPrinter(Printer):

    def do_print(self, message, delay=None):
        print(message)

    def complete(self):
        pass


class LogPrinter(Printer):

    def do_print(self, message, delay=None):
        logger.debug(message)

    def complete(self):
        pass


class SSEPrint(Printer):

    def do_print(self, message, delay=None):
        logger.debug(message=message)

    def complete(self):
        pass
