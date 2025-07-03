import pytest

from backend.agent.planner import PlannerAgent, ProficientDomain
from backend.config.configure import Configure
from backend.llms.llm import LLM
from backend.util.printer import CommandPrinter

printer = CommandPrinter()

llm = LLM(model=Configure.config.llm.model,
          base_url=Configure.config.llm.base_url,
          api_key=Configure.config.llm.api_key,
          printer=printer)


@pytest.mark.asyncio
async def test_planner_task():

    await PlannerAgent(llm=llm, printer=printer).process(
        task="Write a python script to print 'Hello, world!'",)


@pytest.mark.asyncio
async def test_bi_task():
    goal = "How many users are there in total?"

    await PlannerAgent(llm=llm, domain=ProficientDomain.BI, printer=printer).process(task=goal)


@pytest.mark.asyncio
async def test_complex_bi_task():

    goal = "List all users grouped by their role names."

    await PlannerAgent(llm=llm, domain=ProficientDomain.BI, printer=printer).process(task=goal)


@pytest.mark.asyncio
async def test_researcher_task():

    goal = "Find recent studies on the impact of remote work on productivity."

    await PlannerAgent(llm=llm, domain=ProficientDomain.RESEARCHER, printer=printer).process(task=goal)
