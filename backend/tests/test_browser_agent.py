import pytest

from backend.agent.browser import BrowserAgent
from backend.config.configure import Configure
from backend.llms.llm import LLM
from backend.util.printer import CommandPrinter

llm = LLM(model=Configure.config.llm.model,
          base_url=Configure.config.llm.base_url, api_key=Configure.config.llm.api_key)


@pytest.mark.asyncio
async def test_web_search_agent():

    agent = BrowserAgent(llm)

    result = await agent.process("What is the capital of France?")

    assert result is not None


@pytest.mark.asyncio
async def test_navigate_to_page_and_extract_content():
    agent = BrowserAgent(llm)

    result = await agent.process("Explaining what's Python programming language.")

    assert result is not None


@pytest.mark.asyncio
async def test_explain_java_and_rust():
    agent = BrowserAgent(llm, printer=CommandPrinter())

    result = await agent.process("Explaining what's Java And Rust programming language.")

    print(result)

    assert result is not None
