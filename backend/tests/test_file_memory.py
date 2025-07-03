
import pytest

from backend.memory.file_memory import FileMemory
from backend.llms.types import Message


@pytest.mark.asyncio
async def test_file_memory():

    memory = FileMemory()

    await memory.push(id="test_id", messages=[
        Message.human("Hello, world!"),
        Message.assistant("Hello! How can I help you?"),
    ])
    messages = await memory.top(id="test_id", n=2)
    assert len(messages) == 2
    assert messages[0].role == "user"
    assert messages[0].content == "Hello, world!"
    assert messages[1].role == "assistant"

    await memory.clear(id="test_id")
