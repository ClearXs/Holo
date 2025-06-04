import asyncio
import json
import pathlib
from typing import AsyncGenerator, List, Optional
import uuid

from fastapi import APIRouter, Request
from sqlmodel import Session, select
from sse_starlette import EventSourceResponse, ServerSentEvent

from backend.llm.types import ChatStoreOptions, ModelOptions
from backend.llm.util import get_agent
from backend.models import Model, ModelAddPublic, ModelPublic, Vendor, VendorAdd, VendorPublic
from backend.server.types import R
from backend.configure import Configure
from backend.llm.models_sync import retrieve_models, sync_llm_vendors

router = APIRouter(prefix="/llm", tags=["llm"])


@router.get("/available_models", response_model=R[dict])
def get_available_models():
    data_dir = Configure.data_dir
    llm_dir = pathlib.Path(data_dir).joinpath("llm")

    if not llm_dir.exists():
        llm_dir.mkdir()

    model_infos = None
    try:
        with open(llm_dir.joinpath("model_infos.json"), 'r') as f:
            model_infos_json_string = f.read()

            model_infos = json.loads(model_infos_json_string)
    except FileNotFoundError:
        print("No model_infos.json file")

    if model_infos is None:
        model_infos = retrieve_models()

    return R(code=200, data=model_infos, msg="success")


@router.get('/vendors', response_model=R[List[VendorPublic]])
def vendors():
    with Session(Configure.database.engine) as session:
        query = select(Vendor)
        vendors = session.exec(query).all()
    return R(code=200, msg="", data=vendors)


@router.post('/add_vendor', response_model=R[Vendor])
def add_vendor(vendor: VendorAdd):
    with Session(Configure.database.engine) as session:
        vendor.id = uuid.uuid4()
        session.add(vendor)
        session.commit()
        session.refresh(vendor)
    return R(code=200, msg="", data=vendor)


@router.put('/update_vendor', response_model=R[bool])
def update_vendor(vendor: VendorPublic):
    with Session(Configure.database.engine) as session:
        stmt = select(Vendor).where(Vendor.id == uuid.UUID(vendor.id))
        db_vendor = session.exec(stmt).first()
        if vendor.base_url is not None:
            db_vendor.base_url = vendor.base_url
        if vendor.api_key is not None:
            db_vendor.api_key = vendor.api_key
        session.add(db_vendor)
        session.commit()
        session.refresh(db_vendor)
    return R(code=200, msg="", data=True)


@router.delete('/remove_vendor', response_model=R[bool])
def remove_vendor(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Vendor).where(Vendor.id == uuid.UUID(id))
        db_vendor = session.exec(stmt).first()
        session.delete(db_vendor)
        session.commit()
    return R(code=200, msg="", data=True)


@router.get('/models', response_model=R[List[ModelPublic]])
def models():
    with Session(Configure.database.engine) as session:
        query = select(Model)
        models = session.exec(query).all()
    return R(code=200, msg="", data=models)


@router.post('/add_model', response_model=R[Model])
def add_model(model: ModelAddPublic):
    with Session(Configure.database.engine) as session:
        db_model = Model()
        db_model.name = model.name
        db_model.vendor = model.vendor
        db_model.tags = model.tags or []
        db_model.description = model.description
        session.add(db_model)
        session.commit()
        session.refresh(db_model)
    return R(code=200, msg="", data=db_model)


@router.put('/update_model_tags', response_model=R[bool])
def update_model_tags(id: str, tags: List[str]):
    with Session(Configure.database.engine) as session:
        stmt = select(Model).where(Model.id == uuid.UUID(id))
        db_model = session.exec(stmt).first()
        db_model.tags = tags
        session.add(db_model)
        session.commit()
        session.refresh(db_model)
    return R(code=200, msg="", data=True)


@router.put('/update_model_vendor', response_model=R[bool])
def update_model_vender(id: str, vendor: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Model).where(Model.id == uuid.UUID(id))
        db_model = session.exec(stmt).first()
        db_model.vendor = vendor
        session.add(db_model)
        session.commit()
        session.refresh(db_model)
    return R(code=200, msg="", data=True)


@router.put('/update_model_name', response_model=R[bool])
def update_model_name(id: str, name: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Model).where(Model.id == uuid.UUID(id))
        db_model = session.exec(stmt).first()
        db_model.name = name
        session.add(db_model)
        session.commit()
        session.refresh(db_model)
    return R(code=200, msg="", data=True)


@router.delete('/remove_model', response_model=R[bool])
def remove_model(id: str):
    with Session(Configure.database.engine) as session:
        stmt = select(Model).where(Model.id == uuid.UUID(id))
        db_model = session.exec(stmt).first()
        session.delete(db_model)
        session.commit()
    return R(code=200, msg="", data=True)


@router.get("/sync_models", response_model=R[bool])
def sync_models():
    sync_llm_vendors()
    return R(code=200, data=True, msg="success")


@router.post('/chat')
async def chat(prompt: str, model: str,
               thread_key: str = str(uuid.uuid4()),
               store_options: Optional[ChatStoreOptions] = None,
               model_options: Optional[ModelOptions] = None):
    agent = get_agent(model=model, thread_key=thread_key,
                      store_options=store_options, model_options=model_options)
    response = agent.chat(prompt)
    return R(code=200, data=response.response, msg="success")


@router.get("/stream")
async def stream(request: Request,
                 prompt: str,
                 model: str,
                 thread_key: str = str(uuid.uuid4()),
                 token_limit: int | None = None,
                 temperature: float | None = None,
                 max_tokens: float | None = None):

    return EventSourceResponse(
        event_generator(request, prompt=prompt, model=model, thread_key=thread_key,
                        store_options={"token_limit": token_limit}, model_options={"temperature": temperature, "max_tokens": max_tokens}),
        ping=None,  # 禁用内置ping，我们使用自己的心跳机制
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache, no-transform",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )


async def event_generator(
    request: Request,
    prompt: str,
    model: str,
    thread_key: str = str(uuid.uuid4()),
    store_options: Optional[ChatStoreOptions] = None,
    model_options: Optional[ModelOptions] = None
) -> AsyncGenerator[str, None]:
    last_event_time = asyncio.get_event_loop().time()
    complete = False

    try:
        agent = get_agent(model=model, thread_key=thread_key,
                          store_options=store_options, model_options=model_options)
        response = await agent.astream_chat(prompt)
        response_generator = response.async_response_gen()
        last_event_time = asyncio.get_event_loop().time()
        while not complete:
            if await request.is_disconnected():
                break

            current_time = asyncio.get_event_loop().time()
            time_since_last_event = current_time - last_event_time

            if time_since_last_event >= 30:
                yield ServerSentEvent(data="", event="heartbeat")
                last_event_time = current_time

            content = ""
            try:
                chat_content = await asyncio.wait_for(
                    anext(response_generator),
                    timeout=0.1
                )
                content += chat_content
                yield ServerSentEvent(data=json.dumps({'thread_key': thread_key, 'content': content}), event="token")
                last_event_time = asyncio.get_event_loop().time()
            except StopAsyncIteration as e:
                yield ServerSentEvent(data=json.dumps({"status": "complete"}), event="end")
                complete = True
                break
            except asyncio.TimeoutError:
                await asyncio.sleep(0.1)

    except Exception as e:
        yield f"event: error\ndata: {json.dumps({"status": "error", "message": str(e)})}\n\n"
    finally:
        yield ServerSentEvent(data="[done]", event="done")
