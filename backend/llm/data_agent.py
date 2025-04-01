import asyncio
import json
import os
import pathlib

from backend.configure import Configure
from backend.llm.prompt import REWRITE_QUERY_PROMPT
from backend.models import Document
from llama_index.core import SimpleDirectoryReader, Settings, VectorStoreIndex, StorageContext, load_index_from_storage, QueryBundle
from llama_index.core.schema import NodeWithScore
from llama_index.core.base.base_retriever import BaseRetriever
from llama_index.core.node_parser import SentenceSplitter
from llama_index.llms.openllm import OpenLLM
from llama_index.core.indices.keyword_table import KeywordTableIndex
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.embeddings.ollama import OllamaEmbedding
from llama_index.embeddings.siliconflow import SiliconFlowEmbedding

DEFAULT_CHUNK_SIZE = 1024
DEFAULT_CHUNK_OVERLAP = 100
DEFAULT_SEPARATOR = ""


class DataAgent:

    doc: Document

    def __init__(self, doc: Document):
        self.doc = doc

    async def extract_and_save(self):
        # load source -> chunk -> vector_store index and keyword index
        self.setup()

        # load docs
        nodes = self.load_file()
        chunk_params = json.loads(self.doc.chunk_params)

        chunk_size = DEFAULT_CHUNK_SIZE
        if chunk_params is not None and chunk_params['chunk_size'] is not None:
            chunk_size = chunk_params.get('chunk_size')

        chunk_overlap = DEFAULT_CHUNK_OVERLAP
        if chunk_params is not None and chunk_params['chunk_overlap'] is not None:
            chunk_overlap = chunk_params['chunk_overlap']

        separator = DEFAULT_SEPARATOR
        if chunk_params is not None and chunk_params['separator'] is not None:
            separator = chunk_params['separator']

        # split
        splitter = SentenceSplitter(chunk_size=chunk_size,
                                    chunk_overlap=chunk_overlap, separator=separator)
        nodes = splitter.get_nodes_from_documents(nodes)
        nodes = Settings.embed_model(nodes)

        # vector store

        chroma = Configure.vector_store.chroma

        collection_id = str(self.doc.id)
        if chroma.get_collection(collection_id) is not None:
            chroma.delete_collection(collection_id)

        collection = chroma.create_collection(
            self.doc.id)
        vector_store = ChromaVectorStore(chroma_collection=collection)
        vector_store.add(nodes)

        # keyword store
        index = KeywordTableIndex(nodes, llm=Settings.llm)
        keyword_dir = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath('keyword')
        index.storage_context.persist(persist_dir=str(keyword_dir))

    def setup(self):
        config = Configure.config

        Settings.llm = OpenLLM(
            api_base=config.llm.url,
            api_key=config.llm.api_key,
            model=config.llm.model,
            max_tokens=4096,
            is_chat_model=True,
            is_function_calling_model=True,)

        Settings.embed_model = SiliconFlowEmbedding(api_key=config.embedding.api_key,
                                                    model=config.embedding.model)

    def load_file(self):
        filepath = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath(self.doc.name)
        return SimpleDirectoryReader(input_files=[filepath]).load_data()

    async def retrieval(self, question: str, similarity_top_k: int = 3, num_chunks_per_query: int = 5):

        # build fusion retriever
        # vector store
        self.setup()

        # vector store retriever
        collection = Configure.vector_store.chroma.create_collection(
            self.doc.id)
        vector_store = ChromaVectorStore(chroma_collection=collection)

        vector_store_index = VectorStoreIndex(storage_context=StorageContext(
            vector_stores=vector_store))

        vector_retriever = vector_store_index.as_retriever(
            similarity_top_k=similarity_top_k)

        # keyword retriever

        keyword_dir = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath('keyword')
        keyword_index = load_index_from_storage(
            storage_context=StorageContext.from_defaults(persist_dir=keyword_dir))
        keyword_retriever = keyword_index.as_retriever(
            num_chunks_per_query=num_chunks_per_query)

        retriever = FusionRetriever([vector_retriever, keyword_retriever])

        response = RetrieverQueryEngine(retriever=retriever).aquery(question)

        return response


class FusionRetriever(BaseRetriever):

    def __init__(self, retrievers: list[BaseRetriever]):
        self.retrievers = retrievers
        super().__init__()

    def _retrieve(self, query_bundle: QueryBundle) -> list[NodeWithScore]:
        queries = self.rewrite_query(query_bundle.query_str, sub_ques_nums=3)
        result = asyncio.run(self.exec_queries(queries))
        results = self.rerank(result)

        return results

    def rewrite_query(self, query: str, sub_ques_nums: int = 3):
        response = Settings.llm.predict(REWRITE_QUERY_PROMPT,
                                        query=query, sub_ques_nums=sub_ques_nums)

    async def exec_queries(self, queries: list[str], similarity_top_k: int = 3):
        results = []

        for query in queries:
            for retriever in self.retrievers:
                results.append(retriever.aretrieve(query))

    def rerank(result: dict):
        pass
