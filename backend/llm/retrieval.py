from typing import List

from backend.llm.prompt import REWRITE_QUERY_PROMPT
from backend.llm.util import get_embeddings_model
from backend.models import  Knowledge
from llama_index.core import PromptTemplate, Settings, VectorStoreIndex,  QueryBundle
from llama_index.core.schema import NodeWithScore
from llama_index.core.base.base_retriever import BaseRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.vector_stores.chroma import ChromaVectorStore

from backend.server.types import VectorQuery

def retrieval(knowledges: List[Knowledge], query: VectorQuery):
    base_retrievals :List[BaseRetriever]= []

    for knowledge in knowledges:
        vector_store = ChromaVectorStore(chroma_collection=knowledge.id)
        vector_store_index = VectorStoreIndex.from_vector_store(
            vector_store=vector_store)

        vector_retriever = vector_store_index.as_retriever(
            similarity_top_k=query.similarity_top_k,
            vector_store_query_mode=query.mode,
            sparse_top_k=query.sparse_top_k,
            hybrid_top_k=query.hybrid_top_k,
            embed_model=get_embeddings_model(query.embeddings_model))
        base_retrievals.append(vector_retriever)

    retriever = FusionRetriever(base_retrievals)
    response = RetrieverQueryEngine(retriever=retriever, sub_ques_nums=query.sub_ques_nums).query(query.query_str)

    return response

class FusionRetriever(BaseRetriever):

    def __init__(self, retrievers: list[BaseRetriever],sub_ques_nums = 3):
        self.retrievers = retrievers
        self.sub_ques_nums = sub_ques_nums
        super().__init__()

    def _retrieve(self, query_bundle: QueryBundle) -> list[NodeWithScore]:
        queries = self.rewrite_query(query_bundle.query_str)
        results_dic = self.exec_queries(queries)
        results = self.rerank(results_dic)
        return results

    def rewrite_query(self, query: str):
        response = Settings.llm.predict(PromptTemplate(REWRITE_QUERY_PROMPT),
                                        query=query, sub_ques_nums=self.sub_ques_nums)
        return response.split('\n')

    def exec_queries(self, queries: list[str]):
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
