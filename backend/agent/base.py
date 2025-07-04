import abc
from dataclasses import dataclass
import json
from typing import Any, Dict, List, Optional, Union
import uuid

from pydantic import BaseModel

from backend.agent.types import Dependency, Task
from backend.config.configure import Configure
from backend.llms.llm import LLM, Plugin
from backend.memory.types import Memory
from backend.llms.types import Message, Tool
from backend.util import logger
from backend.util.printer import Printer, StdioPrinter


class Snapshot(BaseModel):
    id: str
    agent: str
    task: Union[Task | str]
    time: str
    dependency: Optional[Dependency] = None
    controlled: Optional[bool] = False
    memories: Optional[List[Message]] = []
    cause: Optional[str]


class MetricPlugin(Plugin, abc.ABC):

    @abc.abstractmethod
    def get_metric(self) -> Dict[str, any]:
        raise NotImplementedError("Subclass implementation.")


class CostPlugin(MetricPlugin):

    """
        record each one usage
    """

    completion_tokens: int = 0
    prompt_tokens: int = 0
    total_tokens: int = 0

    def do_inject(self, response):
        usage = response.usage
        if usage is not None:
            self.completion_tokens += usage.completion_tokens
            self.prompt_tokens += usage.prompt_tokens
            self.total_tokens += usage.total_tokens

    def get_metric(self):
        return {
            "completion_tokens": self.completion_tokens,
            "prompt_tokens": self.prompt_tokens,
            "total_tokens": self.total_tokens}


class CountPlugin(MetricPlugin):

    """
        record count of
    """

    count: int = 0

    def do_inject(self, response):
        self.count += 1

    def get_metric(self):
        return {"count": self.count}


@dataclass
class Metric:

    # expend tokens to the completion agent task.
    completion_tokens: int = 0
    prompt_tokens: int = 0
    total_tokens: int = 0

    # count of enquiry llm
    count: int = 0

    # expend time to the completion agent task
    timestamp: float = 0.0

    def to_dict(self) -> Dict[str, Any]:
        from dataclasses import asdict

        return asdict(self)

    def to_json(self) -> str:
        import json

        dict_data = self.to_dict()
        return json.dumps(dict_data)

    def __add__(self, o):

        completion_tokens = self.completion_tokens + o.completion_tokens
        prompt_tokens = self.prompt_tokens + o.prompt_tokens
        total_tokens = self.total_tokens + o.total_tokens
        count = self.count + o.count
        timestamp = self.timestamp + o.timestamp

        return Metric(completion_tokens=completion_tokens, prompt_tokens=prompt_tokens, total_tokens=total_tokens, count=count, timestamp=timestamp)

    @staticmethod
    def loads(json_str: str):
        from dacite import from_dict
        import json

        return from_dict(data_class=Metric, data=json.loads(json_str))


class BaseAgent(abc.ABC):

    result: Dict[str, str] = {}
    trace_llm: Dict[str, LLM] = {}
    metric_plugin: Dict[str, List[MetricPlugin]] = {}

    # each one task expend time.
    timing: Dict[str, int] = {}

    def __init__(self,
                 llm: LLM,
                 memory: Memory,
                 name: str,
                 description: str | None = "",
                 is_persistent: bool = True):
        self.default_llm = llm
        self.name = name
        self.description = description
        self.memory = memory
        self.is_persistent = is_persistent

    @property
    def name(self) -> str:
        return self.name

    @property
    def description(self) -> str:
        return self.description if self.description else ""

    async def process(self,
                      task: Task | str,
                      dependency: Optional[Dependency] = None,
                      controlled: Optional[bool] = False,
                      printer: Printer = StdioPrinter(),
                      **kwargs) -> str:

        err = None
        try:
            await self.do_process(task=task, dependency=dependency, controlled=controlled, printer=printer, **kwargs)
        except Exception as e:
            logger.exception(str(e))
            err = e
            raise e
        finally:
            # save snapshot
            import datetime

            current_time = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')

            if isinstance(task, Task):
                id = task.id
            else:
                id = current_time

            memories = await self.memory.top(id)

            cause = str(err) if err is not None else None

            snapshot = Snapshot(id=id,
                                agent=self.name,
                                task=task,
                                dependency=dependency,
                                controlled=controlled,
                                time=current_time,
                                cause=cause,
                                memories=memories)

            self.save_snapshot_to_file(snapshot)

    @abc.abstractmethod
    async def do_process(self,
                         task: Task | str,
                         dependency: Optional[Dependency] = None,
                         controlled: Optional[bool] = False,
                         printer: Printer = StdioPrinter(),
                         **kwargs):
        raise NotImplementedError("Subclasses must implement this method.")

    def watch_on(self, key: str):
        llm = self.default_llm.copy()
        # add new llm for key
        self.trace_llm[key] = llm

        # new plugins
        plugins = [CostPlugin(), CountPlugin()]
        self.metric_plugin[key] = plugins

        llm.add_plugins(plugins)

        import datetime

        # record time
        timestamp = datetime.datetime.now().timestamp()

        self.timing[key] = timestamp

    def get_prompt(self, prompt_file: str, variables: Dict[str, str] = {}) -> str:
        prompt = _read_prompt_file(prompt_file)
        from backend.util.template import parse

        return parse(prompt, variables)

    async def chat_with_prompt(self,
                               id: str,
                               system_prompt: str,
                               user_message: str,
                               controlled: Optional[bool],
                               dependency: Optional[Dependency],
                               tools: Optional[List[Tool]] = None,
                               stream: bool = False,
                               print_chat_response: bool = False,
                               **options):

        if controlled:
            system_prompt = self._get_system_description_prompt(system_prompt)

            system_prompt = self._add_extra_important_system_prompt(
                system_prompt)

            user_message += self._add_user_message_from_dependencies(
                user_message, dependency=dependency)

        messages = []

        if not await self.memory.contains_system_prompt(id=id):
            messages.append(Message.system(system_prompt))

        messages.append(Message.human(user_message))

        return await self.chat(id=id, messages=messages, tools=tools, stream=stream, print_chat_response=print_chat_response, **options)

    async def chat(self,
                   id: str,
                   messages: List[Message],
                   tools: Optional[List[Tool]] = None,
                   stream: bool = False,
                   print_chat_response: bool = False,
                   **options):
        """"Handles a chat interaction by retrieving the conversation history from memory,"""

        history_memory = await self.memory.top(id=id, n=-1, exclude_role='tool')

        history_memory.extend(messages)

        await self.memory.push(id=id, messages=messages)

        llm = self._get_llm(id)

        (contents, reasons, tools) = await llm.achat(history_memory, tools, stream, print_chat_response, **options)

        # save model response to memory
        if len(contents) > 0:

            assistant_memories = [Message.assistant(
                content) for content in contents]

            await self.memory.push(id=id, messages=assistant_memories)

        if len(tools) > 0:
            tool_memories = [Message.tool(
                tool.id, name=tool.function.name, content=tool.function.arguments) for tool in tools]

            await self.memory.push(id=id, messages=tool_memories)

        return contents, reasons, tools

    async def enquiry(self,
                      messages: List[Message],
                      tools: Optional[List[Tool]] = None,
                      stream: bool = False,
                      print_chat_response: bool = False,
                      **options):

        if id in self.trace_llm:
            llm = self.trace_llm[id]
        else:
            llm = self.default_llm

        return await llm.achat(messages, tools, stream, print_chat_response, **options)

    def shared_memory(self) -> Memory:
        """
        Returns the shared memory for the agent.

        Args:
            id (str): The identifier for the memory.

        Returns:
            Memory: The shared memory instance.
        """
        return self.memory

    def completion(self, key: str, result: Optional[str] = None):
        # save result
        if result is not None:
            self.result[key] = result

        metric = {}

        if key in self.timing:
            start_timestamp = self.timing[key]
            import datetime
            end_timestamp = datetime.datetime.now().timestamp()
            timestamp = end_timestamp - start_timestamp
            metric['timestamp'] = timestamp
            del self.timing[key]

        if key in self.metric_plugin:
            plugins = self.metric_plugin[key]

            for plugin in plugins:
                plugin_metric = plugin.get_metric()
                metric = {**metric, **plugin_metric}

            del self.metric_plugin[key]

        if key in self.trace_llm:

            del self.trace_llm[key]

        if self.is_persistent and len(metric) > 0:
            self._metric_output_to_file(
                key, Metric.loads(json.dumps(metric)))

    def fetch_top(self) -> Optional[str]:
        if self.result:
            _key = next(iter(self.result))
            _value = self.result[_key]
            return _value

    def fetch_result(self, key: str) -> str:
        return self.result.get(key, "")

    def save_snapshot_to_file(self, snapshot: Snapshot):
        snapshot_file_path = Configure.data_dir / \
            'snapshot' / self.name / f"{snapshot.id}.json"

        if not snapshot_file_path.exists():
            snapshot_file_path.parent.mkdir(parents=True, exist_ok=True)

        json_value = snapshot.model_dump_json(indent=4)

        with open(snapshot_file_path, 'w', encoding="UTF-8") as f:
            f.write(json_value)

            logger.debug(
                f"{snapshot.agent} save snapshot to {str(snapshot_file_path)}")

    async def from_snapshot_path_process(self, snapshot_path: str):
        """base on snapshot file proceed process agent task"""
        import pathlib
        snapshot_file_path = pathlib.Path(snapshot_path)

        if not snapshot_file_path.exists():
            raise FileNotFoundError(
                f"{str(snapshot_path)} not found any file.")

        with open(snapshot_file_path, 'r', encoding='UTF-8') as f:
            logger.debug(f"from {str(snapshot_file_path)} load snapshot.")

            json_value = f.read()

            snapshot = Snapshot.model_validate_json(json_value)

            await self.from_snapshot_process(snapshot)

    async def from_snapshot_process(self, snapshot: Snapshot, printer: Printer = StdioPrinter(), **kwargs):
        task = snapshot.task

        # snapshot_information = ""
        snapshot_information = f"""
## Snapshot Information
Time: {snapshot.time}
        """

        if isinstance(task, str):
            if self.name == "Planner":
                new_task = task + snapshot_information
            else:
                new_task = Task(id=str(uuid.uuid1()), goal=task +
                                snapshot_information)
        else:
            new_task = Task(id=str(uuid.uuid1()), goal=task.goal +
                            snapshot_information)

        # load sandbox resource for new task
        sandbox_dir = Configure.data_dir / 'sandbox' / snapshot.id
        if sandbox_dir.exists():
            target_sandbox_dir = Configure.data_dir / 'sandbox' / new_task.id
            if not target_sandbox_dir.exists():
                target_sandbox_dir.mkdir(parents=True, exist_ok=True)
            # copy sandbox resources
            for item in sandbox_dir.iterdir():
                target_item = target_sandbox_dir / item.name
                if not target_item.exists():
                    import shutil

                    if item.is_dir():
                        shutil.copytree(item, target_item)
                    else:
                        # copy file
                        shutil.copy2(item, target_item)

        # load memories from snapshot
        memories = snapshot.memories

        if memories is not None and len(memories) > 0:
            await self.memory.push(id=new_task.id, messages=memories)

        await self.process(task=new_task,
                           dependencies=snapshot.dependency,
                           controlled=snapshot.controlled,
                           printer=printer,
                           **kwargs)

    def list_metrics(self, key: str) -> List[Metric]:
        path = Configure.data_dir / 'metric' / key / self.name + ".jsonl"

        if not path.exists():
            raise FileNotFoundError(f"{str(path)} not found.")

        metrics = []
        with open(path, 'r', encoding="UTF-8") as file:
            for line in file:
                metrics.append(Metric.from_json(line.strip()))

        return metrics

    def _metric_output_to_file(self, key: str, metric: Metric):

        path = Configure.data_dir / 'metric' / key / f"{self.name}.jsonl"

        if not path.parent.exists():
            path.parent.mkdir(parents=True, exist_ok=True)

        with open(path, 'w', encoding="UTF-8") as file:
            file.write(metric.to_json() + '\n')

    def _get_system_description_prompt(self, original_system_prompt: str):
        import datetime

        return f"""
## System Description
System Language: Chinese
Project Root Directory: /data
System Version: 1.0
Current Date: {datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
PowerBy: ClearXs

        """ + original_system_prompt

    def _add_extra_important_system_prompt(self, original_system_prompt: str):
        system_prompt = original_system_prompt
        system_prompt += f"""
## Important Notes
1. You is managed by 'Planner' agent.
2. While executing, you may need to depend on the results of previous agents to help you complete the task more effectively.
            """
        return system_prompt

    def _add_user_message_from_dependencies(self, user_message: str, dependency: Optional[Dependency]):
        if dependency is not None and dependency.has_deps():
            return user_message + f"""

Receive following dependency agent and content:
 {dependency.format_deps()}
            """

        return user_message

    def _get_llm(self, key: Optional[str]) -> LLM:
        if key is None:
            return self.default_llm
        return self.trace_llm.get(key, self.default_llm)

    def _is_termination_from_kwargs(self, kwargs: Dict[str, Any]) -> bool:
        if 'stop_event' in kwargs:
            stop_event = kwargs.get('stop_event')
            import threading
            # check whether stop before process.
            if isinstance(stop_event, threading.Event) and stop_event.is_set():
                return True

        return False


def _read_prompt_file(prompt: str) -> str:
    from backend.config.configure import Configure

    prompt_path = Configure.get_project_path(
    ) / 'backend' / 'prompt' / prompt

    with open(prompt_path, 'r', encoding='utf-8') as file:
        return file.read()
