import R from './type';

export type VectorQuery = {
  sub_ques_nums: number;
  query_embedding?: number[];
  similarity_top_k: number;
  query_str: string;
  mode:
    | 'default'
    | 'sparse'
    | 'hybrid'
    | 'text_search'
    | 'semantic_hybrid'
    | 'svm'
    | 'logistic_regression'
    | 'linear_regression'
    | 'mmr';

  // only for hybrid search (0 for bm25, 1 for vector search)
  alpha?: number;
  // only for mmr
  mmr_threshold?: number;
  // currently only used by postgres hybrid search
  sparse_top_k?: number;
  // return top k results from hybrid search. similarity_top_k is used for dense search top k
  hybrid_top_k?: number;
};

export type RetrievalTesting = {
  knowledge_id: string;
  query: VectorQuery;
  create_at: number;
};

const useRetrievalSettingsApi = () => {
  const list = (knowledgeId: string): Promise<R<RetrievalTesting[]>> => {
    return fetch(
      `/backend/retrieval_settings/list?knowledge_id=${knowledgeId}`,
      {
        method: 'GET',
        headers: { 'content-type': 'json' },
      }
    ).then((res) => {
      return res.json().then();
    });
  };

  return { list };
};

export default useRetrievalSettingsApi;
