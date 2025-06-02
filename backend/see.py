import asyncio
import json
from typing import AsyncGenerator, Literal, Union

from fastapi import Request
from pydantic import BaseModel
from sse_starlette import EventSourceResponse, ServerSentEvent


Event = Union[Literal["progress", "start", "message", "token"
                      "end", "error", "done"], str]


class GenEvent(BaseModel):
    content: str
    event: Event
    message: str

    @staticmethod
    def START() -> "GenEvent":
        return GenEvent(content="", event="start", message="Generation started")

    @staticmethod
    def MESSAGE(content: str) -> "GenEvent":
        return GenEvent(content=content, event="message", message="Message generated")

    @staticmethod
    def ERROR(message: str) -> "GenEvent":
        return GenEvent(content="", event="error", message=message)


def create_event_source_generator(request: Request, gen: AsyncGenerator[GenEvent, None]):
    return EventSourceResponse(
        event_generator(request, gen=gen),
        ping=None,
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


async def event_generator(
    request: Request,
    gen: AsyncGenerator[GenEvent, None],
) -> AsyncGenerator[str, None]:
    last_event_time = asyncio.get_event_loop().time()
    complete = False

    try:
        last_event_time = asyncio.get_event_loop().time()
        while not complete:
            if await request.is_disconnected():
                break

            current_time = asyncio.get_event_loop().time()
            time_since_last_event = current_time - last_event_time

            if time_since_last_event >= 30:
                yield ServerSentEvent(data="", event="heartbeat")
                last_event_time = current_time
            try:
                content = await asyncio.wait_for(
                    anext(gen),
                    timeout=0.1
                )

                if isinstance(content, GenEvent):
                    if content.event == 'error':
                        raise ValueError(
                            "Error in GenEvent: " + content.message)
                    yield ServerSentEvent(data=json.dumps(content), event=content.event)
                    last_event_time = asyncio.get_event_loop().time()
                else:
                    raise TypeError("Generator must yield GenEvent instances")
            except StopAsyncIteration as e:
                yield ServerSentEvent(data=json.dumps({"status": "complete"}), event="end")
                complete = True
                break
            except asyncio.TimeoutError:
                await asyncio.sleep(0.1)

    except Exception as e:
        yield f"event: error\ndata: {json.dumps({'status': 'error', 'message': str(e)})}\n\n"
    finally:
        yield ServerSentEvent(data="[done]", event="done")
