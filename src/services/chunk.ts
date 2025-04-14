import R from './type';

export type Chunk = {
  id: string;
  document: string;
  metadata: Record<string, string>;
  embedding: number[];
};

export type SimilarityChunk = Chunk & {
  similarity: number;
};

export type VectorQuery = {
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

  // only for mmr
  mmr_threshold?: number;
  // currently only used by postgres hybrid search
  sparse_top_k?: number;
  // return top k results from hybrid search. similarity_top_k is used for dense search top k
  hybrid_top_k?: number;
};

const useChunkApi = () => {
  const list = (knowledge_id: string, docId: string): Promise<R<Chunk[]>> => {
    return fetch(
      `/backend/chunk/list?knowledge_id=${knowledge_id}&doc_id=${docId}`,
      {
        method: 'GET',
        headers: { 'content-type': 'application/json' },
      }
    ).then((res) => {
      return res.json().then();
    });
  };

  const deleteChunk = (
    knowledge_id: string,
    chunk_id: string
  ): Promise<R<boolean>> => {
    return fetch(
      `/backend/chunk/delete?knowledge_id=${knowledge_id}&chunk_id=${chunk_id}`,
      {
        method: 'DELETE',
        headers: { 'content-type': 'application/json' },
      }
    ).then((res) => {
      return res.json();
    });
  };

  const batchDeleteChunk = (
    knowledge_id: string,
    chunk_ids: string[]
  ): Promise<R<boolean>> => {
    return fetch(`/backend/chunk/batch_delete?knowledge_id=${knowledge_id}`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(chunk_ids),
    }).then((res) => {
      return res.json();
    });
  };

  const update = (knowledge_id: string, doc_id: string, chunk: Chunk) => {
    return fetch(
      `/backend/chunk/update?knowledge_id=${knowledge_id}&doc_id=${doc_id}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(chunk),
      }
    ).then((res) => {
      return res.json();
    });
  };

  const query = (
    knowledge_id: string,
    query: VectorQuery
  ): Promise<R<SimilarityChunk[]>> => {
    return fetch(`/backend/chunk/query?knowledge_id=${knowledge_id}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(query),
    }).then((res) => {
      return res.json();
    });
  };

  const queryDoc = (
    knowledge_id: string,
    doc_id: string,
    query: VectorQuery
  ): Promise<R<SimilarityChunk[]>> => {
    return fetch(
      `/backend/chunk/query_doc?knowledge_id=${knowledge_id}&doc_id=${doc_id}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(query),
      }
    ).then((res) => {
      return res.json();
    });
  };

  return { list, deleteChunk, batchDeleteChunk, update, query, queryDoc };
};

export default useChunkApi;
