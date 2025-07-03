from backend.agent.reporter import ReporterAgent
from backend.config.configure import Configure
from backend.llms.llm import LLM
import pytest

from backend.util.printer import CommandPrinter

llm = LLM(Configure.config.llm.model, Configure.config.llm.api_key,
          Configure.config.llm.base_url,)
agent = ReporterAgent(llm=llm, printer=CommandPrinter())


@pytest.mark.asyncio
async def test_general_report():
    goal = "generate about personal AI reporter"

    await agent.process(task=goal)


def test_prompt():

    r = agent.get_prompt('reporter.md')
