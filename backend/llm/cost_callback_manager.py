from typing import Any, Dict, List, Optional
from llama_index.core.callbacks.base_handler import BaseCallbackHandler
from llama_index.core.callbacks.token_counting import get_llm_token_counts
from llama_index.core.utilities.token_counting import TokenCounter
from llama_index.core.utils import get_tokenizer
from llama_index.core.callbacks.schema import CBEventType, EventPayload

from sqlmodel import Session

from backend.configure import Configure
from backend.models import Cost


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
                    payload=payload, token=token)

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
