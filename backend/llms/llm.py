import abc
from typing import List, Optional, Tuple
from openai import OpenAI
from openai.types.chat import ChatCompletion, ChatCompletionChunk
from backend.util import logger
from backend.config.configure import Configure
from backend.llms.types import Message, Tool, ToolCall
from backend.util.printer import Printer


class Plugin(abc.ABC):

    @abc.abstractmethod
    def do_inject(self, response: ChatCompletion | ChatCompletionChunk):
        raise NotImplementedError("subclass implement.")


class LLM:

    def __init__(self,
                 model: str,
                 api_key: str,
                 base_url: str,
                 plugins: Optional[List[Plugin]] = None,
                 printer: Optional[Printer] = None):
        self.model = model
        self.api_key = api_key
        self.base_url = base_url
        self.client = OpenAI(base_url=self.base_url, api_key=self.api_key)
        self.plugins = plugins or []
        self.printer = printer

    def add_plugin(self, plugin: Plugin):
        self.plugins.append(plugin)

    def add_plugins(self, plugins: List[Plugin]):
        self.plugins.extend(plugins)

    def chat(self,
             messages: list[Message],
             tools: list[Tool] | None = None,
             stream: bool = True,
             print_chat_response: bool = True,
             **options) -> Tuple[List[str], List[str], List[ToolCall]]:
        """
        message: A list of Message objects, each containing role and content.
        """

        try:
            response: ChatCompletion = self.client.chat.completions.create(
                model=self.model, messages=messages, stream=stream, tools=[tool.to_param() for tool in tools] if tools is not None else None, **options)
        except Exception as e:
            logger.exception(f"chat with llm response error: ${str(e)} ")
            raise e

        self.with_plugin(response)

        if stream == True:
            return self._process_stream(response, print_chat_response)

        tool_calls = []
        contents = []
        reasons = []

        choices = response.choices

        for choice in choices:

            if choice.message.tool_calls is not None:
                tool_calls.extend(choice.message.tool_calls)

            content = choice.message.content

            content, reason = self._parse_reason(content)

            contents.append(content)
            reasons.append(reason)

            if self.printer is not None and print_chat_response:
                if reason is not None:
                    self.printer.chat_reason(reason)

                self.printer.chat_content(content)

        return contents, reasons, tool_calls

    async def achat(self,
                    messages: list[Message],
                    tools: list[Tool] | None = None,
                    stream: bool = True,
                    print_chat_response: bool = True,
                    **options) -> Tuple[List[str], List[str], List[ToolCall]]:
        return self.chat(messages, tools, stream, print_chat_response, **options)

    def _process_stream(self,
                        stream: ChatCompletion,
                        print_chat_response: bool = True):
        tool_calls = []
        contents = []
        reasons = []

        for chunk in stream:

            choices = chunk.choices

            if len(contents) == 0:
                contents = [''] * len(choices)
                reasons = [''] * len(choices)

            for idx, choice in enumerate(choices):
                delta = choice.delta

                # Handle regular text output
                if delta.content:
                    try:
                        if contents[idx] is None:
                            contents[idx] = ""
                    except IndexError:
                        contents.append("")

                    contents[idx] += delta.content

                if self.printer is not None and print_chat_response:
                    self.printer.achat(contents[idx])

                # Handle tool calls
                elif delta.tool_calls:
                    for tc in delta.tool_calls:
                        while len(tool_calls) <= tc.index:
                            tool_calls.append({
                                "id": "", "type": "function",
                                "function": {"name": "", "arguments": ""}
                            })

                        if tc.id:
                            tool_calls[tc.index]["id"] += tc.id
                        if tc.function.name:
                            tool_calls[tc.index]["function"]["name"] += tc.function.name
                        if tc.function.arguments:
                            tool_calls[tc.index]["function"]["arguments"] += tc.function.arguments

        for idx, content in enumerate(contents):
            content, reason = self._parse_reason(content)

            contents[idx] = content

            reasons.append(reason)

        if self.printer is not None and print_chat_response:
            self.printer.complete()

        return contents, reasons, tool_calls

    def _parse_reason(self, origin_content: str):
        try:
            reason_index = origin_content.index('</think>')
        except ValueError as e:
            reason_index = -1
            logger.warning(
                "No think tag found in the response content. This may indicate that the model did not use the think tag as expected."
            )

        reason = None
        content = None
        if reason_index > 0:
            reason = origin_content[:reason_index +
                                    len('</think>')].strip() if reason_index > 0 else ""
            content = origin_content[reason_index +
                                     len('</think>'):].strip() if reason_index > 0 else origin_content.strip()
        else:
            content = origin_content

        return content, reason

    def with_plugin(self, response: ChatCompletion | ChatCompletionChunk):
        if len(self.plugins) > 0:
            for plugin in self.plugins:
                try:
                    plugin.do_inject(response)
                except Exception as e:
                    logger.error(f"inject plugin failed {str(e)}")

    def copy(self):
        return LLM(self.model, self.api_key, self.base_url, self.plugins, self.printer)

    @staticmethod
    def create_from_config(model: str):
        (base_url, api_key) = Configure.config.llm

        return LLM(model=model, api_key=api_key, base_url=base_url)
