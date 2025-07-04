from datetime import date
from enum import Enum
from typing import Any, Dict, Optional
import uuid

from pydantic import BaseModel
from backend.config.configure import Configure
from backend.util import logger
from backend.agent.base import BaseAgent
from backend.agent.types import Dependency,  Task
from backend.memory.file_memory import FileMemory
from backend.memory.types import Memory
from backend.tool.browser import BrowserTool
from backend.llms.types import Message
from backend.util.printer import Printer, StdioPrinter


class State(Enum):
    SEARCH = "search"
    GO_TO = "go_to"
    EXTRACT_CONTENT = "extract_content"
    SCROLL_DOWN = "scroll_down"
    SCROLL_UP = "scroll_up"
    DONE = "done"


class StepTask(BaseModel):
    state: State
    url: Optional[str] = None
    query: Optional[str] = None
    goal: Optional[str] = None
    scroll_amount: Optional[str] = None
    result: Optional[str | Dict[str, Any]] = None


class BrowserAgent(BaseAgent):

    name: str = "Browser"
    description: str = "An agent that performs web searches to gather information."

    browser_tool: BrowserTool = BrowserTool()
    previous_step: StepTask = None

    def __init__(self,
                 llm,
                 memory: Memory = FileMemory(domain="browser")):
        super().__init__(llm, memory, self.name, self.description)
        self.prompt = self.get_prompt("browser.md")

    async def do_process(self,
                         task: Task | str,
                         dependency: Optional[Dependency] = None,
                         controlled: Optional[bool] = False,
                         printer: Printer = StdioPrinter(),
                         **kwargs) -> str:
        if isinstance(task, str):
            goal = task
            id = str(uuid.uuid4())
        else:
            id = task.id
            goal = task.goal

        self.watch_on(key=id)

        system_prompt = f"""

        Research Task: {goal}
        Objective: Find relevant information answering the goal.

        {self.prompt}
        """

        if controlled:

            system_prompt = self._get_system_description_prompt(system_prompt)
            system_prompt = self._add_extra_important_system_prompt(
                system_prompt)

        done = False
        result = None

        while not done:

            if self._is_termination_from_kwargs(kwargs):
                return

            user_message = self.next_prompt(
                goal=goal,
                state=self.previous_step.state.value if self.previous_step is not None else None,
                url_placeholder=self.browser_tool.get_current_tab_info())

            if controlled:
                user_message = self._add_user_message_from_dependencies(
                    user_message, dependency)

            if self.previous_step is None:
                (_, _, tool_calls) = await self.chat(id=id, messages=[Message.system(
                    system_prompt), Message.human(user_message)],
                    tools=[self.browser_tool], stream=False)
            else:
                (_, _, tool_calls) = await self.chat(id=id, messages=[Message.human(user_message)],
                                                     tools=[self.browser_tool], stream=False)

            for tool in tool_calls:
                function = tool.function
                if function.name == self.browser_tool.name:
                    step = StepTask.model_validate_json(function.arguments)

                    printer.tool_choose(
                        self.name, self.browser_tool, **step.model_dump())

                    try:
                        if step.state == State.DONE:
                            done = True
                            self.browser_tool.graceful_shutdown()
                            result = f"{step.result}"
                        elif step.state == State.SEARCH:
                            await self._handle_search_state(step)
                        elif step.state == State.GO_TO:
                            await self._handle_go_to_state(step)
                        elif step.state == State.EXTRACT_CONTENT:
                            await self._handle_extract_content_state(step, id)
                        elif step.state == State.SCROLL_DOWN:
                            await self._handle_scroll_down_state(step)
                        elif step.state == State.SCROLL_UP:
                            await self._handle_scroll_up_state(step)
                        else:
                            raise ValueError(f"Unknown state: {step.state}")
                    except Exception as e:
                        logger.error(f"handle browser state error: {str(e)}")
                        self.browser_tool.graceful_shutdown()
                        self.completion(key=id, result=result)
                        raise e

        self.completion(key=id, result=result)

        return result

    async def _handle_search_state(self, step: StepTask):
        query = await self._search_rewrite(step.query)

        result = await self.browser_tool.web_search(query=query)

        self.previous_step = StepTask(
            state=State.SEARCH,
            action="search",
            query=query,
            goal=step.goal,
            result=result
        )

    async def _handle_go_to_state(self, step: StepTask):
        await self.browser_tool.exec(
            action="go_to", url=step.url)

        self.previous_step = StepTask(
            state=State.GO_TO,
            action="go_to",
            url=step.url,
            goal=step.goal,
            result=""
        )

    async def _handle_extract_content_state(self, step: StepTask, id: str):
        page_source = await self.browser_tool.exec(
            action="extract_content", goal=step.goal)

        # save screenshot
        page_title = self.browser_tool.browser.get_page_title()
        filepath = Configure.data_dir / 'screenshot' / id / f"{page_title}.png"
        self.browser_tool.browser.screenshot(str(filepath))

        import markdownify

        page_content = markdownify.markdownify(page_source)

        prompt = f"""
            Your task is to extract the content of the page. You will be given a page and a goal, and you should extract all relevant information around this goal from the page. If the goal is vague, summarize the page.
            Extraction goal: {step.goal}

            ## Rules
            1. Not exceeding 1000 Words.
            2. Don't Return irrelevant information with your goal. (like as 'Would you like a deeper dive into any specific aspect?', '(Word count: ~250)')
        """

        (extract_contents, _, _) = await self.enquiry(messages=[
            Message.system(prompt), Message.human(page_content[:2000])])

        self.previous_step = StepTask(
            state=State.EXTRACT_CONTENT,
            goal=step.goal,
            result=extract_contents[0]
        )

    async def _handle_scroll_down_state(self, step: StepTask):
        result = self.browser_tool.exec(
            action="scroll_down", scroll_amount=step.scroll_amount)

        self.previous_step = StepTask(
            state=State.SCROLL_DOWN,
            scroll_amount=step.scroll_amount,
            goal=step.goal,
            result=result
        )

    async def _handle_scroll_up_state(self, step: StepTask):
        result = self.browser_tool.exec(scroll_amount=step.scroll_amount)

        self.previous_step = StepTask(
            state=State.SCROLL_UP,
            scroll_amount=step.scroll_amount,
            goal=step.goal,
            result=result
        )

    async def _search_rewrite(self, query: str) -> str:
        date_time = date.today()
        today = date_time.strftime("%B %d, %Y")
        prompt = f"""
        You are a search query optimizer. Your task is to rewrite the search query to make it more effective for web searches.
        Original query: {query}

        Example:
        User: "go to twitter, login with username toto and password pass79 to my twitter and say hello everyone "
        You: Twitter login page. 

        User: "I need info on the best laptops for AI this year."
        You: best laptops 2025 to run Machine Learning model, reviews

        User: "Search for recent news about space missions."
        You: Recent space missions news, {today}

        Do not explain, do not write anything beside the search query.
        Except if query does not make any sense for a web search then explain why and say {State.SEARCH.value}
        Do not try to answer query. you can only formulate search term or exit.
        """

        (contents, _, _) = await self.enquiry(messages=[Message.human(prompt)])

        return contents[0].strip()

    def next_prompt(self,
                    goal: str,
                    state: str,
                    url_placeholder=None) -> str:

        current_state = f"""
            [{self.previous_step.state.value if self.previous_step is not None else 'None'}]
        """

        if self.previous_step is not None:
            state = self.previous_step.state

            if state == State.SEARCH:

                current_state += f"""
                    - Goal: {self.previous_step.goal}
                    - Query: {self.previous_step.query}
                    - Search List: 
                    {self.previous_step.result}
                """
            else:
                current_state += f"""
                    - URL {url_placeholder}
                    - Goal: {self.previous_step.goal}
                    - Results: 
                    {self.previous_step.result}
                """

        current_state += f"""
         [{self.previous_step.state.value if self.previous_step is not None else 'None'}]
        """

        return f"""
            what should I do next to achieve the {goal}?

            Current State
            {current_state}

            For browser interactions:
            - To navigate: browser tool with action="go_to", url="..."
            - To extract: browser_tool with action="extract_content", goal="..."
            - To scroll: browser_tool with action="scroll_down" or "scroll_up"

            Consider both what's visible and what might be beyond the current viewport.
            Be methodical - remember your progress and what you've learned so far.

            If you want to stop the interaction at any point, return the 'done' state.
        """
