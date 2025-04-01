import asyncio
import json
import os
import pathlib
from typing import List

from backend.configure import Configure
from backend.llm.prompt import REWRITE_QUERY_PROMPT
from backend.models import Document
from llama_index.core import SimpleDirectoryReader, PromptTemplate, Settings, VectorStoreIndex, StorageContext, load_index_from_storage, QueryBundle
from llama_index.core.callbacks import CallbackManager
from llama_index.core.schema import NodeWithScore
from llama_index.core.base.base_retriever import BaseRetriever
from llama_index.core.node_parser import SentenceSplitter
from llama_index.llms.openllm import OpenLLM
from llama_index.core.indices.keyword_table import KeywordTableIndex
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.embeddings.siliconflow import SiliconFlowEmbedding
from langfuse.llama_index import LlamaIndexCallbackHandler

DEFAULT_CHUNK_SIZE = 1024
DEFAULT_CHUNK_OVERLAP = 100
DEFAULT_SEPARATOR = ""


class DataAgent:

    doc: Document

    def __init__(self, doc: Document):
        self.doc = doc

    async def extract_and_save(self):
        # load source -> chunk -> vector_store index and keyword index
        setup()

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
        try:

            if chroma.get_collection(collection_id) is not None:
                chroma.delete_collection(collection_id)
        except Exception as e:
            print(f"Error deleting collection {collection_id}: {e}")

        collection = chroma.create_collection(
            self.doc.id)
        vector_store = ChromaVectorStore(chroma_collection=collection)
        vector_store.add(nodes)

        # keyword store
        index = KeywordTableIndex(nodes, llm=Settings.llm)
        keyword_dir = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath('keyword')
        index.storage_context.persist(persist_dir=str(keyword_dir))

    def load_file(self):
        filepath = pathlib.Path(Configure.data_dir).joinpath(
            str(self.doc.id)).joinpath(self.doc.name)
        return SimpleDirectoryReader(input_files=[filepath]).load_data()

    def retrieval(self, question: str, similarity_top_k: int = 3, num_chunks_per_query: int = 5):

        # build fusion retriever
        # vector store
        setup()

        # vector store retriever
        collection = Configure.vector_store.chroma.get_collection(
            self.doc.id)
        vector_store = ChromaVectorStore(chroma_collection=collection)

        vector_store_index = VectorStoreIndex.from_vector_store(
            vector_store=vector_store)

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

        response = RetrieverQueryEngine(retriever=retriever).query(question)

        return response


class FusionRetriever(BaseRetriever):

    def __init__(self, retrievers: list[BaseRetriever]):
        self.retrievers = retrievers
        super().__init__()

    def _retrieve(self, query_bundle: QueryBundle) -> list[NodeWithScore]:
        queries = self.rewrite_query(query_bundle.query_str, sub_ques_nums=3)
        results_dic = self.exec_queries(queries)
        results = self.rerank(results_dic)
        return results

    def rewrite_query(self, query: str, sub_ques_nums: int = 3):
        response = Settings.llm.predict(PromptTemplate(REWRITE_QUERY_PROMPT),
                                        query=query, sub_ques_nums=sub_ques_nums)
        return response.split('\n')

    def exec_queries(self, queries: list[str], similarity_top_k: int = 3):
        results = []

        for query in queries:
            for retriever in self.retrievers:
                results.append(retriever.retrieve(query))

        results_dict = {}
        for i, (query, query_result) in enumerate(zip(queries, results)):
            results_dict[(query, i)] = query_result

        return results_dict

    def rerank(self, results_dic: dict, similarity_top_k: int = 3):

        # BRF rerank algorithm

        k = 60.0
        fused_scores = {}
        text_to_node = {}

        for node_with_scores in results_dic.values():
            for rank, node_with_score in enumerate(sorted(node_with_scores, key=lambda x: x.score or 0.0, reverse=True)):
                text = node_with_score.node.get_content()
                text_to_node[text] = node_with_score
                if text not in fused_scores:
                    fused_scores[text] = 0.0
                fused_scores[text] += 1.0 / (rank + k)

        reranked_results = dict(
            sorted(fused_scores.items(), key=lambda x: x[1], reverse=True))

        reranked_nodes: List[NodeWithScore] = []

        for text, score in reranked_results.items():
            reranked_nodes.append(text_to_node[text])
            reranked_nodes[-1].score = score

        return reranked_nodes[:similarity_top_k]


def setup():
    config = Configure.config

    Settings.llm = OpenLLM(
        api_base=config.llm.url,
        api_key=config.llm.api_key,
        model=config.llm.model,
        max_tokens=2048,
        is_chat_model=True,
        is_function_calling_model=True)

    Settings.embed_model = SiliconFlowEmbedding(api_key=config.embedding.api_key,
                                                model=config.embedding.model)

    langfuse_callback_handler = LlamaIndexCallbackHandler(
        public_key="pk-lf-8379c704-0d5e-4eb0-bf27-1ba233ee4be2",
        secret_key="sk-lf-9f3f7c33-b369-4308-8984-0d23457a52d9",
        host="https://cloud.langfuse.com"
    )
    Settings.callback_manager = CallbackManager([langfuse_callback_handler])
