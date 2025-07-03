import pytest

from backend.agent.mcp import MCPAgent
from backend.config.configure import Configure
from backend.llms.llm import LLM
from backend.util.printer import CommandPrinter

printer = CommandPrinter()

llm = LLM(model=Configure.config.llm.model,
          base_url=Configure.config.llm.base_url,
          api_key=Configure.config.llm.api_key,
          printer=printer)


@pytest.mark.asyncio
async def test_mcp_from_arxiv():
    agent = MCPAgent(llm=llm, printer=printer)
    await agent.do_process("What's the AI agent ?")
    result = agent.fetch_top()
    assert result is not None
