import asyncio
from typing import Any, Dict, List
from mcp.server import Server
import mcp.types as types
from mcp.server.models import InitializationOptions
from mcp.server import NotificationOptions
from mcp.server.stdio import stdio_server

from backend.mcp.arxiv.tools import handle_search, handle_download, handle_list_papers, handle_read_paper
from backend.mcp.arxiv.tools import search_tool, download_tool, list_tool, read_tool
from backend.mcp.arxiv.prompts.handlers import list_prompts as handler_list_prompts
from backend.mcp.arxiv.prompts.handlers import get_prompt as handler_get_prompt
from backend.util import logger


mcp = Server("arxiv")


@mcp.list_prompts()
async def list_prompts() -> List[types.Prompt]:
    """List available prompts."""
    return await handler_list_prompts()


@mcp.get_prompt()
async def get_prompt(
    name: str, arguments: Dict[str, str] | None = None
) -> types.GetPromptResult:
    """Get a specific prompt with arguments."""
    return await handler_get_prompt(name, arguments)


@mcp.list_tools()
async def list_tools() -> List[types.Tool]:
    """List available arXiv research tools."""
    return [search_tool, download_tool, list_tool, read_tool]


@mcp.call_tool()
async def call_tool(name: str, arguments: Dict[str, Any]) -> List[types.TextContent]:
    """Handle tool calls for arXiv research functionality."""
    logger.debug(f"Calling tool {name} with arguments {arguments}")
    try:
        if name == "search_papers":
            return await handle_search(arguments)
        elif name == "download_paper":
            return await handle_download(arguments)
        elif name == "list_papers":
            return await handle_list_papers(arguments)
        elif name == "read_paper":
            return await handle_read_paper(arguments)
        else:
            return [types.TextContent(type="text", text=f"Error: Unknown tool {name}")]
    except Exception as e:
        logger.error(f"Tool error: {str(e)}")
        return [types.TextContent(type="text", text=f"Error: {str(e)}")]


async def main():
    async with stdio_server() as streams:
        await mcp.run(
            streams[0],
            streams[1],
            InitializationOptions(
                server_name="arxiv",
                server_version="1.0.0",
                capabilities=mcp.get_capabilities(
                    notification_options=NotificationOptions(
                        resources_changed=True),
                    experimental_capabilities={},
                ),
            ),
        )

if __name__ == '__main__':
    asyncio.run(main())
