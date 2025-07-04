import json
from typing import List, Optional
import uuid

from pydantic import BaseModel
from backend.llms.types import Message, ToolChoice
from backend.agent.base import BaseAgent
from backend.agent.types import Dependency,  Task
from backend.mcp.client import MCPClient
from backend.memory.file_memory import FileMemory
from backend.memory.types import Memory
from backend.util.printer import Printer, StdioPrinter


class MCPTaskResult(BaseModel):
    terminate: bool
    error: str
    tools: List[ToolChoice]
    result: Optional[str] = None
    think: str


class MCPAgent(BaseAgent):
    """
    MCP_Agent is a specialized agent that interacts with the MCP (Model Control Protocol) server.
    It is designed to handle tasks related to model management, including listing models, creating messages,
    and managing tools.
    """

    name: str = "MCP"
    description: str = "An agent that interacts with the MCP server to manage models and tools."

    def __init__(self,
                 llm,
                 memory: Memory = FileMemory(domain="MCP")):
        super().__init__(llm, memory, self.name, self.description,)

    async def do_process(self,
                         task: Task | str,
                         dependency: Optional[Dependency] = None,
                         controlled: Optional[bool] = False,
                         printer: Printer = StdioPrinter(),
                         **kwargs):

        if isinstance(task, str):
            goal = task
            id = str(uuid.uuid4())
        else:
            id = task.id
            goal = task.goal

        self.watch_on(key=id)

        mcp_client = MCPClient()

        await mcp_client.load_from_file()

        server_tools = await mcp_client.list_tools()

        all_tools = []

        tool_prompt = ""
        for _, tool_list in server_tools.items():
            tool_prompt += "".join([f"""
            - {tool.name}: {tool.description}
              parameters: 
              {json.dumps(tool.parameters, indent=2)}
            """ for tool in tool_list])
            all_tools.extend(tool_list)

        system_prompt = self.get_prompt("mcp.md", {"tools": tool_prompt})

        system_prompt = self._get_system_description_prompt(system_prompt)

        if controlled:
            system_prompt = self._add_extra_important_system_prompt(
                system_prompt)

        procedure = ""

        mcp_result: MCPTaskResult = None

        while mcp_result is None or not mcp_result.terminate:

            if self._is_termination_from_kwargs(**kwargs):
                return

            user_message = f"Task goal: {goal}"

            if procedure:
                user_message += f"""
                    ## Tools use situation:
                    {procedure}
                """

            (contents, _, _) = await self.chat_with_prompt(id=id,
                                                           system_prompt=system_prompt,
                                                           user_message=user_message,
                                                           controlled=controlled,
                                                           dependency=dependency,
                                                           stream=False)

            content = contents[0]

            if content:
                content = content.replace('```json', '')
                content = content.replace('```', '')
                mcp_result = MCPTaskResult.model_validate_json(content)

            if mcp_result.terminate:
                break

            tools = mcp_result.tools

            think = mcp_result.think

            if think:
                printer.think(think, self.name,)

            tool_messages = [Message.tool(tool_call_id=str(uuid.uuid1()), name=tool.name,
                                          content=tool.arguments) for tool in tools]

            await self.memory.push(id=id, messages=tool_messages)

            for tool in tools:

                arguments = json.loads(tool.arguments)

                matching_tools = [
                    mcp_tool for mcp_tool in all_tools if mcp_tool.name == tool.name]

                if matching_tools is not None and len(matching_tools) > 0:
                    match_tool = matching_tools[0]

                    printer.tool_choose(
                        self.name, match_tool, **arguments)

                    toll_use_message = await match_tool.exec_with_message(**arguments)
                    procedure += toll_use_message

        await mcp_client.disconnect_all()

        if mcp_result.error:
            raise ValueError(f"Error in MCP task: {mcp_result.error}")
        else:
            self.completion(key=id, result=mcp_result.result)
