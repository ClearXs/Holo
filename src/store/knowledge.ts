import { Knowledge } from '@/services/knowledge';
import { create } from 'zustand';

type State = {
  knowledge?: Knowledge;
};

type Action = {
  setKnowledge: (knowledge?: Knowledge) => void;
};

const useKnowledgeStore = create<State & Action>((set) => ({
  knowledge: undefined,
  setKnowledge(knowledge) {
    set(() => ({ knowledge }));
  },
}));

export default useKnowledgeStore;
