import pytest

from backend.tool.searxng import SearxngTool


@pytest.mark.asyncio
async def test_simple_search():
    tool = SearxngTool()
    result = await tool.exec("google")
    assert "No search results, web search failed." not in result
