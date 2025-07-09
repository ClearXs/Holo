import asyncio
import json
from typing import AsyncGenerator, Literal, TypedDict, Union

from fastapi import Request
from sse_starlette import EventSourceResponse, ServerSentEvent
from backend.util import logger


Event = Union[Literal["progress", "start", "message", "token"
                      "end", "error", "done"], str]


class GenEvent(TypedDict):
    content: str
    event: Event
    message: str

    @staticmethod
    def START() -> "GenEvent":
        event = GenEvent()
        event["content"] = ""
        event["event"] = "start"
        event["message"] = "Generation started"
        return event

    @staticmethod
    def MESSAGE(content: str) -> "GenEvent":
        event = GenEvent()
        event['message'] = content
        event['event'] = "message"
        return event

    @staticmethod
    def ERROR(message: str) -> "GenEvent":
        event = GenEvent()
        event["event"] = "error"
        event["message"] = message
        return event


def create_event_source_generator(request: Request, gen: AsyncGenerator[GenEvent, None]):
    return EventSourceResponse(
        event_generator(request, gen=gen),
        ping=None,
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Headers": "Cache-Control"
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

        # begin
        yield ServerSentEvent(data=json.dumps({"event": 'start'}), event="start")

        while not complete:
            if await request.is_disconnected():
                break

            current_time = asyncio.get_event_loop().time()
            time_since_last_event = current_time - last_event_time

            if time_since_last_event >= 30:
                yield ServerSentEvent(data="", event="heartbeat")
                last_event_time = current_time
            try:
                event = await asyncio.wait_for(
                    anext(gen),
                    timeout=0.1
                )

                if event["event"] == 'error':
                    raise ValueError(
                        "Error in GenEvent: " + event["message"])
                yield ServerSentEvent(data=json.dumps(event), event=event["event"])
                last_event_time = asyncio.get_event_loop().time()
            except StopAsyncIteration as e:
                yield ServerSentEvent(data=json.dumps({"event": 'end'}), event="end")
                complete = True
                break
            except asyncio.TimeoutError:
                await asyncio.sleep(0.1)

    except Exception as e:
        logger.exception(e)
        yield ServerSentEvent(data=json.dumps({"message": str(e), "event": 'error'}), event="error")
    finally:
        yield ServerSentEvent(data=json.dumps({"event": 'done'}), event="done")
