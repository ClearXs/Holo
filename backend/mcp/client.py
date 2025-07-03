from contextlib import AsyncExitStack
from typing import Any, Dict, List, Optional, Tuple
from mcp import ClientSession, StdioServerParameters, stdio_client
from mcp.client.stdio import stdio_client
from mcp.client.streamable_http import streamablehttp_client
from mcp.client.sse import sse_client
from pydantic import BaseModel

from backend.config.configure import Configure
from backend.llms.types import Tool


class MCPTool(Tool):

    name: str
    description: str
    parameters: Dict[str, Any]
    server_id: str
    session: ClientSession

    def __init__(self, server_id: str, session: ClientSession, **kwargs: Any):
        super().__init__(**kwargs)
        self.server_id = server_id
        self.session = session

    async def exec(self, **kwargs: Any) -> str:
        result = await self.session.call_tool(self.name, arguments=kwargs)

        if result.isError:
            raise ValueError(result.content[0].text)

        return result.content[0].text

    def to_nl_des(self):
        return super().to_nl_des()


class SSEServerParameters(BaseModel):
    url: str


class StreamHttpServerParameters(BaseModel):
    url: str


ConnectServerParams = StdioServerParameters | SSEServerParameters | StreamHttpServerParameters


async def connect(params: ConnectServerParams) -> Tuple[ClientSession, AsyncExitStack]:
    exit_stack = AsyncExitStack()

    if isinstance(params, StdioServerParameters):
        read_stream, write_stream = await exit_stack.enter_async_context(
            stdio_client(params))
    elif isinstance(params, SSEServerParameters):
        read_stream, write_stream = await exit_stack.enter_async_context(
            sse_client(url=params.url))
    elif isinstance(params, StreamHttpServerParameters):
        read_stream, write_stream = await exit_stack.enter_async_context(
            streamablehttp_client(url=params.url))
    else:
        await exit_stack.aclose()
        raise ValueError("Unsupported server parameters type")

    session = await exit_stack.enter_async_context(ClientSession(read_stream=read_stream, write_stream=write_stream))
    await session.initialize()
    return session, exit_stack


class MCPClient:
    sessions: Dict[str, ClientSession] = {}
    exit_stacks: Dict[str, AsyncExitStack] = {}

    async def connect_stdio(self, id: str, params: StdioServerParameters):
        (session, exit_stack) = await connect(params=params)
        self.sessions[id] = session
        self.exit_stacks[id] = exit_stack

    async def connect_sse(self, id: str, params: SSEServerParameters):
        (session, exit_stack) = await connect(params=params)
        self.sessions[id] = session
        self.exit_stacks[id] = exit_stack

    async def connect_stream_http(self, id: str, params: StreamHttpServerParameters):
        (session, exit_stack) = await connect(params=params)
        self.sessions[id] = session
        self.exit_stacks[id] = exit_stack

    def get_session(self, id: str) -> Optional[ClientSession]:
        return self.sessions.get(id)

    def exist_session(self, id: str) -> bool:
        return self.sessions.get(id) is not None

    async def list_tools(self) -> Dict[str, List[MCPTool]]:
        """
            list all tools
            return server id and list of tool instances
        """
        server_tools = {}
        for id, session in self.sessions.items():
            list_tools = await session.list_tools()
            tools = [MCPTool(
                server_id=id,
                session=session,
                name=tool.name,
                description=tool.description,
                parameters=tool.inputSchema) for tool in list_tools.tools]
            server_tools[id] = tools
        return server_tools

    async def disconnect(self, id: str):
        if id in self.sessions:
            await self.exit_stacks[id].aclose()
            del self.sessions[id]
            del self.exit_stacks[id]
        else:
            raise ValueError(f"No session found with id: {id}")

    async def disconnect_all(self):
        for id in list(self.sessions.keys()):
            await self.disconnect(id)

    async def load_from_file(self, mcp_json_path: Optional[str] = None):
        import os
        import pathlib
        import json
        from backend.config.configure import Configure

        if mcp_json_path is None:
            mcp_json_path = str(
                Configure.get_project_path() / 'backend' / 'mcp.json')

        mcp_json_path = pathlib.Path(mcp_json_path)

        with open(mcp_json_path, 'r') as file:
            mcp = json.load(file)
            await self.load_from_resource(mcp)

    async def load_from_local(self):
        import json

        # load mcp for db
        db_path = Configure.get_project_path() / "backend" / "mcp" / "db.py"
        db_params = StdioServerParameters.model_validate_json(json.dumps({
            "command": "python",
            "args": [str(db_path)],
            "cwd": str(Configure.get_project_path()),
            "env": {
                "PYTHONPATH": str(Configure.get_project_path())
            }
        }))

        await self.connect_stdio(id="db_schema", params=db_params)

        # load mcp for arxiv

        arxiv_path = Configure.get_project_path() / "backend" / "mcp" / \
            "arxiv" / '__init__.py'
        arxiv_params = StdioServerParameters.model_validate_json(json.dumps({
            "command": "python",
            "args": [str(arxiv_path)],
            "cwd": str(Configure.get_project_path()),
            "env": {
                "PYTHONPATH": str(Configure.get_project_path())
            }
        }))

        await self.connect_stdio(id="arxiv", params=arxiv_params)

    async def load_from_resource(self, resource: Dict[str, Any]):
        import json
        mcp_servers = resource.get("mcp", {}).get("mcpServers", {})
        for key, server in mcp_servers.items():
            if server.get("url") is not None:
                params = StreamHttpServerParameters.model_validate_json(
                    server)
                await self.connect_stream_http(id=key, params=json.dumps(server))
            else:
                params = StdioServerParameters.model_validate_json(
                    json.dumps(server))
                await self.connect_stdio(id=key, params=params)

    @staticmethod
    async def read_from_file(mcp_json_path: Optional[str] = None):
        import os
        import pathlib
        import json

        if mcp_json_path is None:
            mcp_json_path = os.path.join(os.getcwd(), 'mcp.json')

        mcp_json_path = pathlib.Path(mcp_json_path)

        with open(mcp_json_path, 'r') as file:
            mcp = json.load(file)
            return await MCPClient.read_from_resource(mcp)

    @staticmethod
    async def read_from_resource(resource: Dict[str, Any]):
        client = MCPClient()
        await client.load_from_resource(resource)
        return client
