import pathlib
from typing import List

from backend.configure import Configure
from backend.llm.prompt import REWRITE_QUERY_PROMPT
from backend.llm.util import setup
from backend.models import Document
from llama_index.core import PromptTemplate, Settings, VectorStoreIndex, StorageContext, load_index_from_storage, QueryBundle
from llama_index.core.schema import NodeWithScore, TransformComponent, BaseNode
from llama_index.core.base.base_retriever import BaseRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.vector_stores.chroma import ChromaVectorStore


class Retriever:

    knowledge_id: str
    doc: Document

    def __init__(self, knowledge_id: str, doc: Document):
        self.knowledge_id = knowledge_id
        self.doc = doc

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
