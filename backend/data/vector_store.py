from pathlib import Path
import pathlib
from typing import Optional
from backend.config import Config
from backend.data.type import DataStore
import chromadb


class VectorStore(DataStore):

    chroma: Optional[chromadb.ClientAPI] = None

    def refresh(self, config: Config):
        self.setup(config)

    def setup(self, config: Config):
        host = config.vector_store.host
        if host == 'local':
            import os
            root = os.getcwd()
            chroma_path = pathlib.Path(root) / config.data_dir / 'chroma'
            self.chroma = chromadb.PersistentClient(str(chroma_path))
        else:
            port = config.vector_store.port
            self.chroma = chromadb.HttpClient(
                host=host, port=port)
