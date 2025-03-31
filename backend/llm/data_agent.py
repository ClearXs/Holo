import pathlib

from backend.configure import Configure
from backend.models import Document
from llama_index.core import SimpleDirectoryReader, Settings
from llama_index.core.node_parser import SentenceSplitter
from llama_index.llms.openllm import OpenLLM
from llama_index.core.indices.keyword_table import KeywordTableIndex
from llama_index.core.storage import StorageContext


DEFAULT_CHUNK_SIZE = 1024
DEFAULT_CHUNK_OVERLAP = 100
DEFAULT_SEPARATOR = ""


class DataAgent:

    doc: Document

    def __init__(self, doc: Document):
        self.doc = doc

    async def run(self):

        # load source -> chunk -> vector_store index and keyword index
        self.setup()

        nodes = await self.load_file()
        chunk_params = self.doc.chunk_params

        chunk_size = DEFAULT_CHUNK_SIZE
        if chunk_params is not None and chunk_params['chunk_size'] is not None:
            chunk_size = chunk_params['chunk_size']

        chunk_overlap = DEFAULT_CHUNK_OVERLAP
        if chunk_params is not None and chunk_params['chunk_overlap'] is not None:
            chunk_overlap = chunk_params['chunk_overlap']

        separator = DEFAULT_SEPARATOR
        if chunk_params is not None and chunk_params['separator'] is not None:
            separator = chunk_params['separator']

        splitter = SentenceSplitter(chunk_size=chunk_size,
                                    chunk_overlap=chunk_overlap, separator=separator)

        nodes = splitter.get_nodes_from_documents(nodes)

        collection = Configure.vector_store.chroma.create_collection(
            self.doc.id)

        storage_context = StorageContext.from_defaults(
            vector_store=collection)

        KeywordTableIndex.from_documents()

        StorageContext.persist()
        pass

    def setup(self):
        config = Configure.config

        Settings.llm = OpenLLM(
            api_base=config.llm.url, api_key=config.llm.api_key, model=config.llm.model)

        Settings.embed_model = OpenLLM(
            api_base=config.embed.url, api_key=config.embed.api_key, model=config.embed.model)

    async def load_file(self):
        filepath = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath(self.doc.name)
        reader = SimpleDirectoryReader(input_files=[filepath])
        return reader.aload_data()
