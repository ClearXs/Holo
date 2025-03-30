import { Knowledge } from '@/services/knowledge';
import { create } from 'zustand';

export type KnowledgeStore = {
  knowledge?: Knowledge;
  setKnowledge: (knowledge: Knowledge) => void;
};

const useKnowledgeStore = create<KnowledgeStore>((set) => {
  return {
    knowledge: undefined,
    setKnowledge: (knowledge) => {
      set({ knowledge });
    },
  };
});

export default useKnowledgeStore;
