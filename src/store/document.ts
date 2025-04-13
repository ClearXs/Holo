import { Doc } from '@/services/doc';
import { create } from 'zustand';

type State = {
  doc?: Doc;
};

type Action = {
  setDoc: (doc?: Doc) => void;
};

const useDocStore = create<State & Action>((set) => ({
  doc: undefined,
  isCleaningUp: false,
  setDoc(doc) {
    set(() => ({ doc }));
  },
}));

export default useDocStore;
