import threading
from typing import Dict, List, Literal, Optional
from pydantic import BaseModel

from backend.config.configure import Configure
from backend.util import logger


class Task(BaseModel):
    id: str
    goal: str


class TaskStep(BaseModel):
    id: str
    agent: str
    deps: List[str]
    task: str
    retry: int = Configure.config.agent.runtime.retry


class TaskResult(BaseModel):
    status: Literal['completed', 'error']
    content: str
    goal: str
    task: TaskStep
    feedback: Optional[str] = None


class Dependent(BaseModel):
    task: TaskStep
    result: str


class Dependency(BaseModel):
    results: List[TaskResult]

    def get_outputs(self, juncture=","):
        return juncture.join([r.content for r in self.results])

    def has_deps(self):
        return len(self.results) > 0

    def format_deps(self):

        if not self.has_deps():
            return ""

        output = ""

        for result in self.results:

            output += "\n" + \
                f""" agent[{result.task.agent}] goal[{result.goal}]  result[{result.content}] status[{result.status}] """

        return output.strip()


class PlanNode(BaseModel):
    id: str
    deps: List[str] = []
    parents: List["PlanNode"] = []
    children: List["PlanNode"] = []

    def has_parent(self) -> bool:
        return len(self.parents) > 0

    def has_children(self) -> bool:
        return len(self.children) > 0

    def add_parent(self, parent: "PlanNode"):
        self.parents.append(parent)

    def add_children(self, children: "PlanNode"):
        self.children.append(children)

    @property
    def deps(self) -> List[str]:
        return self.deps

    @staticmethod
    def from_task(task: TaskStep):
        return PlanNode(id=task.id, task=task, deps=task.deps)

    def copy(self):
        return PlanNode(id=self.id, deps=self.deps, parents=self.parents, children=self.children)


virtual_node = PlanNode(id="VirtualNode", deps=[], parents=[], children=[])


class Plan:
    step: int = 0
    goal: str
    tasks: List[TaskStep]
    current_task: Optional[TaskStep] = None
    results: Dict[str, TaskResult] = {}

    def __init__(self,
                 id: str,
                 goal: str,
                 tasks: List[TaskStep]):
        self.id = id
        self.goal = goal
        self.tasks = tasks

    def next(self) -> List[TaskStep]:
        """ retrieve next available task """
        if self.step > len(self.tasks) - 1:
            raise ValueError("No more tasks to process.")

        # make sure current task is completed and not retry count gt 0
        if self.current_task is not None:
            if self.current_task.id in self.results:
                result = self.results[self.current_task.id]
                if result.status == 'error' and self.current_task.retry > 0:
                    raise ValueError(
                        f"Task {self.current_task.id} is already processed with error status, retry count: {self.current_task.retry}.")

        self.current_task = self.tasks[self.step]

        try:
            return (self.agents[self.current_task.agent], self.current_task)
        finally:
            self.step += 1

    def has_next(self) -> bool:
        """ has_next checks if there are more tasks to process. """
        # make sure current task is completed and not retry count gt 0
        if self.current_task is not None:
            if self.current_task.id in self.results:
                result = self.results[self.current_task.id]
                if result.status == 'error' and self.current_task.retry > 0:
                    return False

        return self.step < len(self.tasks)

    def append_task(self, task: TaskStep) -> None:
        """ append_task adds a new task to the plan. """
        if self.find_task_by_id(task.id) is not None:
            raise ValueError(
                f"Task with id {task.id} already exists in the plan.")
        self.tasks.append(task)

    def update_task(self, task: TaskStep) -> None:
        """ update_task updates an existing task in the plan. if task is completed, it cannot be updated and raise ValueError. """
        existing_task = self.find_task_by_id(task.id)
        if existing_task is None:
            raise ValueError(
                f"Task with id {task.id} does not exist in the plan.")

        if existing_task.id in self.results:
            status = self.results[existing_task.id].status
            if status == 'completed':
                raise ValueError(
                    f"Task with id {task.id} is already completed and cannot be updated.")
        index = self.tasks.index(existing_task)
        # keep the retry count
        task.retry = existing_task.retry
        self.tasks[index] = task

    def remove_tasks(self, task_id: List[str]) -> None:
        """ remove_tasks removes tasks from the plan by their IDs. if task is completed, it cannot be removed and raise ValueError. """
        for id in task_id:
            task = self.find_task_by_id(id)
            if task is None:
                raise ValueError(
                    f"Task with id {id} does not exist in the plan.")

            index = self.tasks.index(task)

            if index < self.step:
                raise ValueError(
                    f"Task with id {id} is already processed and cannot be removed.")

            if id in self.results:
                result = self.results[id]
                if result.status == 'completed':
                    raise ValueError(
                        f"Task with id {id} is already completed and cannot be removed.")
                del self.results[id]

            self.tasks.remove(task)

    def get_dependency(self, task_id: str) -> Optional[Dependency]:
        retrieval_task = None

        for task in self.tasks:
            if task.id == task_id:
                retrieval_task = task

        task = retrieval_task
        deps = task.deps
        results = []
        for n in deps:
            deps_task = self.find_task_by_id(n)
            if deps_task is None:
                continue
            task_result = self.results.get(n)
            if task_result is not None:
                results.append(task_result)

        if len(results) == 0:
            return None

        return Dependency(results=results)

    def find_task_by_id(self, task_id: str) -> Optional[TaskStep]:
        """ find_task_by_id retrieves a task by its ID. """
        for task in self.tasks:
            if task.id == task_id:
                return task
        return None

    def update_task_result(self, task_id: str, task_result: TaskResult) -> None:
        """ update_task_result updates the result of a task by its ID. """
        self.results[task_id] = task_result

    def is_completed_for(self, task: TaskStep) -> bool:
        """ is_completed_for checks if a task is completed. """
        if task.id in self.results:
            result = self.results[task.id]
            return result.status == 'completed'
        return False

    def notify_error(self, error: Exception):
        pass


class AsyncPlan(Plan):
    goal: str
    tasks: List[TaskStep]
    results: Dict[str, TaskResult] = {}
    root: PlanNode
    lock: threading.Lock

    running_task: List[str] = []
    top_tasks: List[str] = []

    error: Optional[Exception] = None

    def __init__(self,
                 id: str,
                 goal: str,
                 tasks: List[TaskStep]):
        self.id = id
        self.goal = goal
        self.tasks = tasks

        self._build_from_bottom_to_up_graph(tasks=tasks)
        self.lock = threading.RLock()

    def next(self) -> List[TaskStep]:
        """ retrieve next available task """
        with self.lock:
            executable_tasks = sorted(list(
                set(self.top_tasks) - set(self.running_task)))
            self.running_task.extend(executable_tasks)

            return [self.find_task_by_id(task) for task in executable_tasks]

    def has_next(self) -> bool:
        # self spin lock when all task is running
        while set(self.running_task) == set(self.top_tasks):
            # if existing error then throwing.
            if self.error is not None:
                error = self.error
                self.error = None
                raise error

            if self.is_complete():
                return False

        return not self.is_complete()

    def append_task(self, task: TaskStep) -> None:
        """ append_task adds a new task to the plan. """
        if self.find_task_by_id(task.id) is not None:
            raise ValueError(
                f"Task with id {task.id} already exists in the plan.")
        with self.lock:
            self.tasks.append(task)
            self._build_from_bottom_to_up_graph(self.tasks)

    def update_task(self, task: TaskStep) -> None:
        """ update_task updates an existing task in the plan. if task is completed, it cannot be updated and raise ValueError. """
        existing_task = self.find_task_by_id(task.id)
        if existing_task is None:
            raise ValueError(
                f"Task with id {task.id} does not exist in the plan.")

        if existing_task.id in self.results:
            status = self.results[existing_task.id].status
            if status == 'completed':
                raise ValueError(
                    f"Task with id {task.id} is already completed and cannot be updated.")

        with self.lock:
            index = self.tasks.index(existing_task)
            # keep the retry count
            task.retry = existing_task.retry
            self.tasks[index] = task

    def remove_tasks(self, task_id: List[str]) -> None:
        with self.lock:
            for id in task_id:
                task = self.find_task_by_id(id)
                if task is None:
                    raise ValueError(
                        f"Task with id {id} does not exist in the plan.")

                if id in self.results:
                    result = self.results[id]
                    if result.status == 'completed':
                        logger.error(
                            f"Task with id {id} is already completed and cannot be removed.")
                        continue

                    del self.results[id]

                self.tasks.remove(task)

                if id in self.running_task:
                    self.running_task.remove(id)

            self._build_from_bottom_to_up_graph(self.tasks)

    def update_task_result(self, task_id: str, task_result: TaskResult) -> None:
        """ ensure task complete and retry == 0 remove running tasks """
        with self.lock:
            self.results[task_id] = task_result

            if task_result.status == 'completed' or task_result.task.retry == 0:
                self.running_task.remove(task_id)
            self._build_from_bottom_to_up_graph(self.tasks)

    def is_complete(self):
        for task in self.tasks:
            if task.id not in self.results:
                return False

            result = self.results[task.id]

            if result.status != 'completed' and task.retry > 0:
                return False

        return True

    def notify_error(self, error):
        self.error = error

    def _build_from_bottom_to_up_graph(self, tasks: List[TaskStep] = []):
        root = virtual_node.copy()
        task_nodes: Dict[str, PlanNode] = {}

        for task in tasks:
            # expel complete node and retry == 0 node
            if task.id in self.results and (self.results[task.id].status == 'completed' or task.retry == 0):
                continue

            task_nodes[task.id] = PlanNode.from_task(task)

        if len(task_nodes) == 0:
            self.root = root
            self.top_tasks = []
            return

        if len(task_nodes) == 1:
            (_, node) = task_nodes.popitem()
            root.add_parent(node)
            self.top_tasks = [node.id]
            self.root = root
            return

        for _, node in task_nodes.items():
            deps = node.deps
            for dep in deps:
                if dep in task_nodes:
                    parent_node = task_nodes[dep]
                    node.add_parent(parent_node)
                    parent_node.add_children(node)

        for _, node in task_nodes.items():
            if not node.has_children():
                root.add_parent(node)

        self.root = root
        self.top_tasks = AsyncPlan._search_top_nodes(self.root)

    @staticmethod
    def _search_top_nodes(root: PlanNode):
        node = root

        if not node.has_parent():
            return [node.id]

        top_nodes = set()
        parents = node.parents
        for parent_node in parents:
            top_nodes.update(AsyncPlan._search_top_nodes(parent_node))

        return top_nodes
