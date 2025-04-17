import asyncio
import json
import pathlib
from typing import AsyncGenerator, List
import uuid

from fastapi import APIRouter, Request
from sqlmodel import Session, select
from sse_starlette import EventSourceResponse

from backend.llm.util import get_agent, get_model
from backend.models import Model, ModelPublic, Vendor, VendorPublic
from backend.server.types import R
from backend.configure import Configure
from backend.llm.models_sync import retrieve_models, sync_llm_vendors

from llama_index.core.base.llms.types import ChatMessage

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


@router.put('/update_vendor', response_model=R[bool])
def update_vendor(vendor: VendorPublic):
    with Session(Configure.database.engine) as session:
        stmt = select(Vendor).where(Vendor.id == uuid.UUID(vendor.id))
        db_vendor = session.exec(stmt).first()
        db_vendor.base_url = vendor.base_url
        db_vendor.api_key = vendor.api_key
        session.add(db_vendor)
        session.commit()
        session.refresh(db_vendor)
    return R(code=200, msg="", data=True)


@router.get('/models', response_model=R[List[ModelPublic]])
def models():
    with Session(Configure.database.engine) as session:
        query = select(Model)
        models = session.exec(query).all()
    return R(code=200, msg="", data=models)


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


@router.get("/sync_models", response_model=R[bool])
def sync_models():
    sync_llm_vendors()
    return R(code=200, data=True, msg="success")


@router.get('/chat')
async def chat(prompt: str, model: str):
    agent = get_agent(model=model)
    response = await agent.chat(prompt)
    return R(code=200, data=response.get('response'), msg="success")


@router.get("/stream")
async def stream(request: Request):
    sse = EventSourceResponse()

    # return EventSourceResponse(
    #     event_generator(request, conversation_id, prompt),
    #     ping=None,  # 禁用内置ping，我们使用自己的心跳机制
    #     media_type="text/event-stream",
    #     headers={
    #         "Cache-Control": "no-cache, no-transform",
    #         "Connection": "keep-alive",
    #         "X-Accel-Buffering": "no"
    #     }
    # )


# async def event_generator(
#     request: Request,
#     conversation_id: str,
#     prompt: str
# ) -> AsyncGenerator[str, None]:
#     """
#     事件生成器，支持：
#     1. 与LLM交互并流式返回结果
#     2. 心跳保持连接
#     3. 连接断开检测
#     """
#     client_id = str(uuid.uuid4())
#     print(f"Client {client_id} connected to conversation {conversation_id}")

#     # 用于跟踪最后一次输出的时间
#     last_event_time = asyncio.get_event_loop().time()
#     complete = False

#     try:
#         # 开始生成LLM响应
#         response_generator = generate_llm_response(prompt)

#         while not complete:
#             # 检查客户端是否断开连接
#             if await request.is_disconnected():
#                 print(f"Client {client_id} disconnected")
#                 break

#             current_time = asyncio.get_event_loop().time()
#             time_since_last_event = current_time - last_event_time

#             # 如果超过心跳间隔且没有其他事件，发送心跳
#             if time_since_last_event >= HEARTBEAT_INTERVAL:
#                 yield json.dumps({
#                     "event": "heartbeat",
#                     "data": ""
#                 })
#                 last_event_time = current_time

#             # 尝试从LLM获取下一个响应部分
#             try:
#                 token = await asyncio.wait_for(
#                     anext(response_generator),
#                     timeout=0.1  # 短超时，不阻塞心跳
#                 )
#                 yield json.dumps({
#                     "event": "token",
#                     "id": str(uuid.uuid4()),
#                     "data": json.dumps({
#                         "conversation_id": conversation_id,
#                         "token": token
#                     })
#                 })
#                 last_event_time = asyncio.get_event_loop().time()
#             except StopAsyncIteration:
#                 # 响应完成
#                 yield json.dumps({
#                     "event": "end",
#                     "data": json.dumps({
#                         "conversation_id": conversation_id,
#                         "status": "complete"
#                     })
#                 })
#                 complete = True
#                 break
#             except asyncio.TimeoutError:
#                 # 超时继续循环检查心跳和断开连接
#                 await asyncio.sleep(0.1)

#     except asyncio.CancelledError:
#         print(f"Connection cancelled for client: {client_id}")
#     finally:
#         print(f"Connection closed for client: {client_id}")
