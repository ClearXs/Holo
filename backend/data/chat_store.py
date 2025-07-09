from typing import Optional
from backend.config.config import Config
from backend.data.type import DataStore
from llama_index.storage.chat_store.postgres import PostgresChatStore
from llama_index.storage.chat_store.sqlite import SQLiteChatStore
from llama_index.core.storage.chat_store import BaseChatStore


class ChatStore(DataStore):
    chat_store: Optional[BaseChatStore] = None

    def refresh(self, config: Config):
        self.setup(config)

    def setup(self, config: Config):
        if config.database.db_type == 'postgresql':
            url = f"postgresql+psycopg2://{config.database.username}:{config.database.password}@{config.database.host}:{config.database.port}/{config.database.database}"
            self.chat_store = PostgresChatStore.from_uri(url)

        elif config.database.db_type == 'sqlite':
            from backend.config.config import root
            import pathlib

            url = f"sqlite:///{str(pathlib.Path(root).parent.parent / config.data_dir)}/{config.database.database}"
            self.chat_store = SQLiteChatStore.from_uri(url)
