import pathlib

from backend.config.configure import Configure
from llama_index.core import load_index_from_storage, StorageContext


def get_keyword_index(doc_id: str):
    keyword_dir = pathlib.Path(Configure.data_dir).joinpath(
        str(doc_id)).joinpath('keyword')
    return load_index_from_storage(
        storage_context=StorageContext.from_defaults(persist_dir=keyword_dir))
