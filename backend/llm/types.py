
from typing import TypedDict


class ModelOptions(TypedDict):
            temperature: float
            max_tokens: int


class ChatStoreOptions(TypedDict):
    token_limit: int