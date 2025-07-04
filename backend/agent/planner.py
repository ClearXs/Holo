import abc
import asyncio
from concurrent.futures import Future, ThreadPoolExecutor
import enum
from functools import reduce
import json
import threading
from typing import Dict, List, Optional, Tuple
import uuid

from backend.agent.browser import BrowserAgent
from backend.agent.reporter import ReporterAgent
from backend.config.configure import Configure
from backend.sandbox.docker import DockerSandbox
from backend.sandbox.sandbox import Sandbox
from backend.util import logger
from backend.agent.base import BaseAgent, Metric
from backend.agent.mcp import MCPAgent
from backend.agent.BI.sql import SQLAgent
from backend.agent.types import AsyncPlan, Dependency, Plan,  Task, TaskStep
from backend.agent.coder import CoderAgent
from backend.agent.file import FileAgent
from backend.agent.types import TaskResult
from backend.llms.llm import LLM
from backend.memory.file_memory import FileMemory
from backend.memory.types import Memory
from backend.llms.types import Message
from backend.util.printer import Printer, StdioPrinter


class ProficientDomain(enum.Enum):
    BI = "BI"
    OPTOMETRY = "optometry"
    RESEARCHER = "researcher"
    GEO_SPATIAL = "geospatial"

    @staticmethod
    def from_literal(literal: str):
        for domain in ProficientDomain:
            if domain.value == literal:
                return domain
        raise ValueError(f"No ProficientDomain found for literal: {literal}")


class DomainDialect(abc.ABC):

    @abc.abstractmethod
    async def rewrite_goal(self, goal: str) -> str:
        raise NotImplementedError("Must implement rewrite_goal method")

    @abc.abstractmethod
    async def get_extra_system_rules(self) -> str:
        raise NotImplementedError(
            "Must implement get_extra_system_rules method")


class BIDomainDialect(DomainDialect):

    async def rewrite_goal(self, agent: BaseAgent, goal: str) -> str:
        from backend.prompt.domain.bi import REWRITE
        system_prompt = REWRITE
        (contents, _, _) = await agent.enquiry(messages=[Message.system(
            system_prompt), Message.human(goal)])

        return contents[0]

    async def get_extra_system_rules(self) -> str:
        from backend.prompt.domain.bi import EXTRA_SYSTEM_RULE
        return EXTRA_SYSTEM_RULE


class ResearcherDomainDialect(DomainDialect):

    async def rewrite_goal(self, agent: BaseAgent, goal: str) -> str:
        from backend.prompt.domain.researcher import REWRITE
        system_prompt = REWRITE
        (contents, _, _) = await agent.enquiry(messages=[Message.system(
            system_prompt), Message.human(goal)])

        return contents[0]

    async def get_extra_system_rules(self) -> str:
        from backend.prompt.domain.researcher import EXTRA_SYSTEM_RULES
        return EXTRA_SYSTEM_RULES


domain_dialect = {
    ProficientDomain.BI.value: BIDomainDialect(),
    ProficientDomain.RESEARCHER.value: ResearcherDomainDialect(),
}


class RuntimeObservable(threading.Thread):

    futures: List[Future] = []
    has_done: bool = False

    def __init__(self, plan: Plan):
        super().__init__(daemon=True)
        self.plan = plan

    def run(self):
        while not self.has_done:
            for future in self.futures:
                if future.done():
                    ex = future.exception()
                    if ex is not None:
                        self.plan.notify_error(ex)
                        break

                    self.futures.remove(future)

    def add_future(self, future: Future):
        self.futures.append(future)

    def finish(self):
        for future in self.futures:
            future.cancel()

        self.has_done = True


class PlannerAgent(BaseAgent):

    name: str = "Planner"
    description: str = "An agent that creates a plan to accomplish a task using other agents."
    agents: Dict[str, BaseAgent] = {}

    def __init__(self,
                 llm: LLM,
                 memory: Memory = FileMemory(domain="planner"),
                 domain: Optional[ProficientDomain | str] = None):

        super().__init__(llm=llm,
                         name=self.name,
                         description=self.description,
                         memory=memory)

        self.agents = {
            CoderAgent.name: CoderAgent(llm),
            FileAgent.name: FileAgent(llm),
            MCPAgent.name: MCPAgent(llm),
            SQLAgent.name: SQLAgent(llm),
            BrowserAgent.name: BrowserAgent(llm),
            ReporterAgent.name: ReporterAgent(llm)
        }

        self.domain = domain

    async def do_process(self,
                         task: Task | str,
                         dependency: Optional[Dependency] = None,
                         controlled: Optional[bool] = False,
                         printer: Printer = StdioPrinter(),
                         **kwargs):

        if isinstance(task, Task):
            goal = task.goal
        else:
            goal = task

        extra_system_rules = None

        if self.domain is not None:
            (goal, extra_system_rules) = await self._goal_rewrite(goal)

        printer.tool_choose(self.name, "planning", **{
            "action": 'make', 'goal': goal})

        plan = await self._make_plan(
            goal=goal,
            deps_agents=self.agents,
            extra_system_rules=extra_system_rules if extra_system_rules is not None else None)

        self.watch_on(key=plan.id)

        # startup sandbox
        sandbox = DockerSandbox(id=plan.id)
        await sandbox.run()

        observable = RuntimeObservable(plan)
        observable.start()

        executor = ThreadPoolExecutor(
            max_workers=Configure.config.agent.runtime.parallel_nums)

        stop_event = threading.Event()

        try:
            # execute -> feedback -> whether revise plan -> update task Re-ACT framework
            while plan.has_next():
                printer.task_situation(
                    plan.id, goal, plan.tasks, plan.results)

                tasks = plan.next()

                for task in tasks:
                    future = executor.submit(
                        self.task_process,
                        goal,
                        plan,
                        task, sandbox, printer, stop_event, **kwargs)

                    observable.add_future(future)
        except Exception as e:
            logger.exception(f"Planner encounter fatal error {str(e)}")
            stop_event.set()
            raise e
        finally:
            # clean resources
            self.completion(key=plan.id)

            observable.finish()

            executor.shutdown(wait=False, cancel_futures=True)

            printer.accomplish()

            await sandbox.exit()

    def task_process(self,
                     goal: str,
                     plan: Plan,
                     task: TaskStep,
                     sandbox: Sandbox,
                     printer: Printer,
                     stop_event: threading.Event,
                     **kwargs):
        def run_task_async():
            return asyncio.run(self._async_task_process(goal, plan, task, sandbox, printer, stop_event, **kwargs))

        return run_task_async()

    async def _async_task_process(self,
                                  goal: str,
                                  plan: Plan,
                                  task: TaskStep,
                                  sandbox: Sandbox,
                                  printer: Printer,
                                  stop_event: threading.Event,
                                  **kwargs):

        agent = self.agents[task.agent]
        self.agents[task.agent]

        dependency = plan.get_dependency(task.id)
        error_message = None

        while task.retry > 0 and not plan.is_completed_for(task):
            try:
                agent_goal = task.task

                printer.process(agent_goal, agent.name, )

                domain = None
                if isinstance(self.domain, ProficientDomain):
                    domain = self.domain.value
                elif isinstance(self.domain, str):
                    domain = self.domain

                await agent.process(
                    Task(id=plan.id, goal=agent_goal),
                    dependency,
                    sandbox=sandbox,
                    controlled=True,
                    printer=printer,
                    **{**kwargs, "domain": domain, "stop_event": stop_event})

                r = agent.fetch_result(plan.id)

                task_result = TaskResult(
                    status='completed', content=r, goal=agent_goal, task=task)

            except Exception as e:
                error_message = f"🤖 {agent.name}: processing task failed {task.task}: {e}"
                logger.error(error_message)

                printer.error(error_message)

                task_result = TaskResult(
                    status='error', content=str(e), goal=agent_goal, task=task)

                task.retry -= 1

            plan.update_task_result(task.id, task_result)

            self._feedback(goal, plan, task_result, printer)

            printer.plan_revise(goal, plan.tasks, plan.results)

        error = None

        if task.retry == 0 and not plan.is_completed_for(task):
            printer.error(
                f"🤖 {agent.name}: achieve 2 retries maximum counts opportunity, Stop this plan.")

            # stop the plan
            error = RuntimeError(
                f"🤖 {agent.name}: achieve 2 retries maximum counts opportunity, Stop this plan.")

        if error is not None:
            raise error

    def get_total_metrics(self, key: str) -> Metric:
        """get planning runtime all metrics."""
        total_metric = []
        for _, agent in self.agents.items():
            sub_metrics = agent.list_metrics(key)
            total_metric.extend(sub_metrics)

        self_metrics = self.list_metrics(key)

        total_metric.extend(self_metrics)

        return reduce(lambda pre, cur: pre + cur,  self_metrics, Metric())

    async def _make_plan(self,
                         goal: str,
                         deps_agents: Dict[str, BaseAgent],
                         **kwargs):

        system_message = self.get_prompt("planner.md")

        system_message = system_message.replace(
            "{agents}", "\n".join([f"{agent.name}: {agent.description}" for name, agent in deps_agents.items()]))

        if 'extra_system_rules' in kwargs:
            extra_system_rules = kwargs['extra_system_rules']

            system_message += f"""
                Extra rules:
                {extra_system_rules}
            """

        user_message = f"Create a reasonable plan with clear steps to accomplish the goal: {goal}\n\n"

        plan_id = str(uuid.uuid4())

        (contents, _, _) = await self.chat(id=plan_id, messages=[Message.system(
            system_message), Message.human(user_message)], stream=True)

        for content in contents:
            content = content.replace("```json", "")
            content = content.replace("```", "")

            tasks: List[TaskStep] = [TaskStep.model_validate_json(
                json.dumps(task)) for task in json.loads(content)]

            plan = AsyncPlan(plan_id, goal, tasks)

            return plan

    async def _feedback(self, goal: str, plan: Plan, task_result: TaskResult, printer: Printer):
        message = f"""
        You need feedback current task is completed, if not completed provide the feedback.
        now we have main goal: {goal},
        decomposition sub-goal: {task_result.task.task}.
        current task result is {task_result.content}, and the status is {task_result.status}.
        Please provide feedback for the task result, and whether the plan needs to be revised.
        You Must Provide the feedback in json format, like this (Not Allowed response any nature language: 'Extra Data...'):
        ```json
        {{
            "feedback": "your feedback",
            "revise": true or false
        }}
        ```
        If revise is true, You should invoke planning tool. the planning tool will help you to create a new plan.
        If revise is false, you should return the feedback only.

        """

        (contents, _, _) = await self.chat(id=plan.id,
                                           messages=[Message.human(
                                               content=message)],
                                           stream=False)

        for content in contents:
            content = content.replace("```json", "")
            content = content.replace("```", "")

            feedback = json.loads(content)
            is_revise = feedback['revise']
            if is_revise:
                logger.info(
                    f"Plan needs to be revised, invoking planning tool.")

            printer.tool_choose(self.name, "planning", **{
                "action": 'revise', 'feedback': feedback['feedback']})

            await self._revise_plan(plan=plan)

    async def _revise_plan(self, plan: Plan) -> List[Task]:
        """
            revise the plan based on the current task status and goal.
        """
        completed_tasks_status = []
        failed_tasks_status = []
        wait_tasks_status = []

        for task in plan.tasks:
            if task.id in plan.results:
                result = plan.results[task.id]
                if result.status == 'completed':
                    completed_tasks_status.append(
                        f'task id = {task.id} {task.task}')
                elif result.status == 'error':
                    failed_tasks_status.append(
                        f'task id = {task.id} {task.task} {result.feedback}')
                else:
                    wait_tasks_status.append(
                        f'task id = {task.id} {task.task}')
            else:
                wait_tasks_status.append(f'task id = {task.id} {task.task}')

        system_message = f"""
            You are plan formulate assistant, we are goal is **{plan.goal}**

            Now we have follow task:

            {"\n".join([task.model_dump_json() for task in plan.tasks])}

            Please update the task list based on the goal and the current task status (you may add or remove tasks). 

            ## Response foF JSON Format

            {{
                "updated_tasks": [ {{'id': '', 'task': '', 'agent': '' , 'deps': ['id']}}, ... ],
                "add_tasks": [ {{'id': '', 'task': '', 'agent': '', 'deps': ['id']}}, ... ],
                "removed_tasks": [ ids ],
                "reasoning": "Explain why the task is being modified, supplemented, or reordered."
            }}

            Where:
            - "updated_tasks": update tasks for next plan task content.
            - "add_tasks": add tasks for next plan task content.
            - "removed_tasks": remove task id. 
            - "reasoning": Explain why the task is being modified, supplemented, or reordered.

            ## Example:

            {{
                "updated_tasks": [ {{'id': '1', 'task': 'Search for reliable weather APIs', 'agent': 'web'. 'deps': ['2']}}],
                "add_tasks": [ {{'id': '2', 'task': 'These are the results of various steps taken to create a weather app, resume what has been done and conclude', 'agent': 'casual', 'deps': ['id']}} ],
                "removed_tasks": [ '1', '2' ],
                "reasoning": "Explain why the task is being modified, supplemented, or reordered."
            }}

            ## Rules:
                1. You Must Be response for JSON format.
                2. You should update completed tasks to the next step if they are completed.
        """

        user_message = f"""

            The task status is as follows:

            - completed task:
                {"\n".join([f"{index + 1}. {task}" for (index, task) in enumerate(completed_tasks_status)]) if len(completed_tasks_status) > 0 else "None"}

            - failed task:
                {"\n".join([f"{index + 1}. {task}" for (index, task) in enumerate(failed_tasks_status)]) if len(failed_tasks_status) > 0 else "None"}

            - wait task:
                {"\n".join([f"{index + 1}. {task}" for (index, task) in enumerate(wait_tasks_status)]) if len(wait_tasks_status) > 0 else "None"}
        """

        (contents, _, _) = await self.enquiry(messages=[Message.assistant(system_message), Message.human(user_message)])

        for content in contents:

            content = content.replace("```json", " ")
            content = content.replace("```", " ")

            self._update_goal_task(content, plan)

        return plan

    def _update_goal_task(self, content: str, plan: Plan) -> Tuple[List[TaskStep], List[TaskStep], List[str]]:
        """
            prase_update_goal_task prases the update goal task from the content.
        """

        update_goal_task = json.loads(content)

        reasoning = update_goal_task['reasoning']

        logger.debug(
            f"Now we will update tasks based on the reasoning: {reasoning}")

        updated_tasks = [TaskStep.model_validate_json(
            json.dumps(task)) for task in update_goal_task['updated_tasks']]

        if len(updated_tasks) > 0:
            for task in updated_tasks:
                try:
                    plan.update_task(task)
                except ValueError as e:
                    logger.warning(
                        f'Update task {task.id} {task.task} failed: {e}')
                    pass

        add_tasks = [TaskStep.model_validate_json(
            json.dumps(task)) for task in update_goal_task['add_tasks']]

        if len(add_tasks) > 0:
            for task in add_tasks:
                try:
                    plan.append_task(task)
                except ValueError as e:
                    logger.warning(
                        f'Add task {task.id} {task.task} failed: {e}')

        removed_tasks = update_goal_task['removed_tasks']

        if len(removed_tasks) > 0:
            try:
                plan.remove_tasks(removed_tasks)
            except ValueError as e:
                logger.warning(
                    f'Remove tasks {removed_tasks} failed: {e}')

    async def _goal_rewrite(self, goal: str) -> Tuple[str, str]:
        domain = None
        if isinstance(self.domain, ProficientDomain):
            domain = self.domain.value
        elif isinstance(self.domain, str):
            domain = self.domain

        dialect = domain_dialect.get(domain, None)

        if dialect is not None:
            new_goal = await dialect.rewrite_goal(self, goal)
            extra_system_rules = await dialect.get_extra_system_rules()
            return new_goal, extra_system_rules
        else:
            logger.debug(f"Not support domain {self.domain}")
            return goal, ""
