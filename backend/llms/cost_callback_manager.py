import json
from typing import Any, Dict, List, Optional
from llama_index.core.callbacks.base_handler import BaseCallbackHandler
from llama_index.core.callbacks.token_counting import get_llm_token_counts
from llama_index.core.utilities.token_counting import TokenCounter
from llama_index.core.utils import get_tokenizer
from llama_index.core.callbacks.schema import CBEventType, EventPayload

from sqlmodel import Session

from backend.config.configure import Configure
from backend.server.models import Cost


class CostCallbackHandler(BaseCallbackHandler):

    def __init__(self,
                 event_starts_to_ignore: Optional[List[CBEventType]] = None,
                 event_ends_to_ignore: Optional[List[CBEventType]] = None,) -> None:
        super().__init__(event_starts_to_ignore or [], event_ends_to_ignore or [])
        self._token_counter = TokenCounter(tokenizer=get_tokenizer())

    def on_event_start(self,
                       event_type: CBEventType,
                       payload: Optional[Dict[str, Any]] = None,
                       event_id: str = "",
                       parent_id: str = "",
                       **kwargs: Any) -> None:
        return

    def on_event_end(self,
                     event_type: CBEventType,
                     payload: Optional[Dict[str, Any]] = None,
                     event_id: str = "",
                     **kwargs: Any) -> None:

        token = 0
        if (
            event_type == CBEventType.LLM
            and event_type not in self.event_ends_to_ignore
            and payload is not None
        ):
            token = get_llm_token_counts(
                token_counter=self._token_counter,
                payload=payload,
                event_id=event_id,
            ).total_token_count
        elif (
            event_type == CBEventType.EMBEDDING
            and event_type not in self.event_ends_to_ignore
            and payload is not None
        ):
            for chunk in payload.get(EventPayload.CHUNKS, []):
                token += self._token_counter.get_string_tokens(chunk)

        cost = Cost(event_id=event_id, event_type=event_type,
                    payload=self._payload_serialization(payload), token=token)

        with Session(Configure.database.engine) as session:
            session.add(cost)
            session.commit()

    def start_trace(self, trace_id: Optional[str] = None):
        return

    def end_trace(
        self,
        trace_id: Optional[str] = None,
        trace_map: Optional[Dict[str, List[str]]] = None,
    ) -> None:
        return

    def _payload_serialization(self, payload: Dict[str, Any]):
        # 处理 payload 为可序列化的字典
        serializable_payload = None
        if payload is not None:
            try:
                # 尝试直接序列化
                serializable_payload = json.loads(json.dumps(payload))
            except TypeError:
                # 失败时，处理特殊对象
                serializable_payload = {}
                for key, value in payload.items():
                    if key == "messages" and isinstance(value, list):
                        # 处理消息列表，通常包含 ChatMessage 对象
                        serializable_payload[key] = [
                            {"role": msg.role, "content": msg.content}
                            if hasattr(msg, "role") and hasattr(msg, "content")
                            else str(msg) for msg in value
                        ]
                    else:
                        # 对其他不可序列化对象进行简单转换
                        try:
                            serializable_payload[key] = json.loads(
                                json.dumps(value))
                        except TypeError:
                            serializable_payload[key] = str(value)
        return serializable_payload
