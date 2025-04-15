import { VectorQuery } from '@/services/retrieval_settings';
import { create } from 'zustand';

type KnowledgeVectorQuery = VectorQuery & { knowledge_ids: string[] };

type State = {
  vectorQuery: KnowledgeVectorQuery;
};

type Action = {
  setVectorQuery: (vectorQuery: KnowledgeVectorQuery) => void;
};

export const DEFAULT_VECTOR_QUERY: KnowledgeVectorQuery = {
  knowledge_ids: [],
  sub_ques_nums: 3,
  query_str: '',
  similarity_top_k: 1,
  mode: 'default',
  sparse_top_k: 1,
  mmr_threshold: 0.1,
  hybrid_top_k: 1,
};

const useVectorQueryStore = create<State & Action>((set) => ({
  vectorQuery: DEFAULT_VECTOR_QUERY,
  setVectorQuery(vectorQuery) {
    set({ vectorQuery });
  },
}));

export default useVectorQueryStore;
