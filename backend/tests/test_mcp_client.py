import pytest

from backend.mcp.client import MCPClient


@pytest.mark.asyncio
async def test_read_local_mcp_json():
    import os
    import pathlib

    root = os.getcwd()
    mcp_json_path = pathlib.Path(root) / 'backend' / 'mcp.json'

    client = await MCPClient.read_from_file(mcp_json_path)

    assert client.exist_session('db_schema') == True

    tools = await client.list_tools()

    assert 'db_schema' in tools


async def test_read_local():

    client = MCPClient()
    await client.load_from_local()

    assert client.exist_session('db_schema') == True
