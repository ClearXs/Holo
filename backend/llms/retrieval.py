from typing import List

from backend.config.configure import Configure
from backend.llms.prompt import REWRITE_QUERY_PROMPT
from backend.llms.util import get_embeddings_model, get_llm
from backend.server.models import Knowledge, VectorQuery
from llama_index.core import PromptTemplate, VectorStoreIndex,  QueryBundle
from llama_index.core.schema import NodeWithScore
from llama_index.core.base.base_retriever import BaseRetriever
from llama_index.core.query_engine import RetrieverQueryEngine
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.core.response_synthesizers import (
    get_response_synthesizer,
)
from llama_index.llms.openllm import OpenLLM


def retrieval(knowledge_list: List[Knowledge], query: VectorQuery):
    base_retrievals: List[BaseRetriever] = []

    for knowledge in knowledge_list:
        settings = knowledge.settings
        embed_model = get_embeddings_model(settings['embeddings_model'])
        model = get_llm(settings['model'])
        chroma = Configure.vector_store.chroma
        coll = chroma.get_collection(str(knowledge.id))
        vector_store = ChromaVectorStore(chroma_collection=coll)
        vector_store_index = VectorStoreIndex.from_vector_store(
            vector_store=vector_store, embed_model=embed_model)

        vector_retriever = vector_store_index.as_retriever(
            similarity_top_k=query.similarity_top_k,
            vector_store_query_mode=query.mode,
            sparse_top_k=query.sparse_top_k,
            hybrid_top_k=query.hybrid_top_k,
            embed_model=embed_model)
        base_retrievals.append(vector_retriever)

    retriever = FusionRetriever(
        model=model, retrievers=base_retrievals, sub_ques_nums=query.sub_ques_nums)

    synthesizer = get_response_synthesizer(llm=model)

    response = RetrieverQueryEngine(
        retriever=retriever, response_synthesizer=synthesizer).query(query.query_str)

    return response


class FusionRetriever(BaseRetriever):

    def __init__(self,
                 model: OpenLLM,
                 retrievers: list[BaseRetriever],
                 sub_ques_nums: int = 3,):
        self.retrievers = retrievers
        self.sub_ques_nums = sub_ques_nums
        self.model = model
        super().__init__()

    def _retrieve(self, query_bundle: QueryBundle) -> list[NodeWithScore]:
        queries = self.rewrite_query(query_bundle.query_str)
        results_dic = self.exec_queries(queries)
        results = self.rerank(results_dic)
        return results

    def rewrite_query(self, query: str):
        response = self.model.predict(PromptTemplate(REWRITE_QUERY_PROMPT),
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
