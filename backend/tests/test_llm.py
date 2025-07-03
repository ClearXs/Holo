import pytest
from backend.llms.llm import LLM
from backend.util.printer import CommandPrinter

llm = LLM(model="qwen3-30b-a3b",
          base_url="http://192.168.110.191:30010/v1", api_key="chatbi", printer=CommandPrinter())


@pytest.mark.asyncio
async def test_no_stream():

    (contents, _, tool_calls) = await llm.achat(
        messages=[{"role": "user", "content": "Hello, world!"}], stream=False)

    print(contents)


@pytest.mark.asyncio
async def test_stream():
    await llm.achat(messages=[{"role": "user", "content": "Hello, world!"}], stream=True,)
