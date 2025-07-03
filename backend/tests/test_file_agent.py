import pytest
from backend.agent.file import FileAgent
from backend.config.configure import Configure
from backend.llms.llm import LLM
from backend.util.printer import CommandPrinter


llm = LLM(model=Configure.config.llm.model,
          base_url=Configure.config.llm.base_url, api_key=Configure.config.llm.api_key)


@pytest.mark.asyncio
async def test_file_write():

    agent = FileAgent(llm=llm, printer=CommandPrinter())

    r = await agent.process(
        task="Write a file named test.txt with content 'Hello, World!'")
