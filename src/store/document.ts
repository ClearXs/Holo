import { Doc } from '@/services/doc';
import { create } from 'zustand';

type State = {
  doc?: Doc;
  isCleaningUp: boolean;
};

type Action = {
  setDoc: (doc?: Doc) => void;
  setCleaningUp: (status: boolean) => void;
};

const useDocStore = create<State & Action>((set) => ({
  doc: undefined,
  isCleaningUp: false,
  setDoc(doc) {
    set(() => ({ doc }));
  },
  setCleaningUp(status) {
    set(() => ({ isCleaningUp: status }));
  },
}));

export default useDocStore;
