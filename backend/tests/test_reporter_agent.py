from backend.agent.reporter import ReporterAgent
from backend.config.configure import Configure
from backend.llms.llm import LLM
import pytest

from backend.util.printer import CLIPrinter

llm = LLM(Configure.config.llm.model, Configure.config.llm.api_key,
          Configure.config.llm.base_url,)
agent = ReporterAgent(llm=llm)


@pytest.mark.asyncio
async def test_general_report():
    goal = "generate about personal AI reporter"

    await agent.process(task=goal, printer=CLIPrinter())


def test_prompt():

    r = agent.get_prompt('reporter.md')
