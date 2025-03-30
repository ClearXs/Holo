
from typing import Optional
from backend.config import Config
from backend.data.type import DataStore
import chromadb


class VectorStore(DataStore):

    chroma: Optional[chromadb.HttpClient] = None

    def refresh(self, config: Config):
        self.setup(config)

    def setup(self, config: Config):
        self.chroma = chromadb.HttpClient(
            host=config.vector_store.host, port=config.vector_store.port)
