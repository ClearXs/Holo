import os
import pathlib
from typing import Optional
from backend.config.config import Config, read_config
from backend.data.chat_store import ChatStore
from backend.data.database import Database
from backend.data.vector_store import VectorStore

root = os.getcwd()


class Configure:
    data_dir: pathlib.Path = pathlib.Path(root).joinpath("data")
    database: Optional[Database] = None
    vector_store: Optional[VectorStore] = None
    chat_store: Optional[ChatStore] = None
    config: Optional[Config] = None

    @staticmethod
    def reload():
        Configure.config = read_config()
        # reload data_dir
        Configure.data_dir = pathlib.Path(root).joinpath(Configure.data_dir)
        Configure.database.refresh(Configure.config)
        Configure.vector_store.refresh(Configure.config)
        Configure.chat_store.refresh(Configure.config)

    @staticmethod
    def get_project_path():
        return pathlib.Path(root)


def init_configure():
    if Configure.config is None:
        Configure.config = read_config()

        Configure.data_dir = pathlib.Path(root).joinpath(Configure.data_dir)

        if os.path.exists(Configure.data_dir) == False:
            os.makedirs(Configure.data_dir)

        Configure.database = Database()
        Configure.database.setup(Configure.config)

        Configure.vector_store = VectorStore()
        Configure.vector_store.setup(Configure.config)

        Configure.chat_store = ChatStore()
        Configure.chat_store.setup(Configure.config)


init_configure()
