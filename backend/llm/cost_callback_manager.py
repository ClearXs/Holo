from typing import Any, Dict, List, Optional
from llama_index.core.callbacks.base_handler import BaseCallbackHandler
from llama_index.core.callbacks import TokenCountingHandler
from llama_index.core.callbacks.schema import CBEventType

class CostCallbackHandler(BaseCallbackHandler):

    def __init__(self,
                 event_starts_to_ignore: Optional[List[CBEventType]] = None,
                 event_ends_to_ignore: Optional[List[CBEventType]] = None,) -> None:
        super().__init__(event_starts_to_ignore or [], event_ends_to_ignore or [])
        self.tokenCountingHandler = TokenCountingHandler()

    def on_event_start(self,
                       event_type: CBEventType,
                       payload: Optional[Dict[str, Any]] = None,
                       event_id: str = "",
                       parent_id: str = "",
                       **kwargs: Any) -> None:
        pass

    def on_event_end(self,
                     event_type: CBEventType,
                     payload: Optional[Dict[str, Any]] = None,
                     event_id: str = "",
                     **kwargs: Any) -> None:


        self.tokenCountingHandler.on_event_end(event_type=event_type, payload=payload, event_id=event_id)
        pass

    def start_trace(self, trace_id: Optional[str] = None):
        pass

    def end_trace(
        self,
        trace_id: Optional[str] = None,
        trace_map: Optional[Dict[str, List[str]]] = None,
    ) -> None:
        pass
