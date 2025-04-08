import { ModelInfo, Vendor } from '@/services/llm';
import { create } from 'zustand';

export type VendorModel = Vendor & {
  models: ModelInfo[];
};

type State = {
  models: ModelInfo[];
  vendors: Vendor[];
};

type Action = {
  setModels: (models: ModelInfo[]) => void;
  setVendors: (vendors: Vendor[]) => void;
};

const useModelStore = create<State & Action>((set) => ({
  models: [],
  vendors: [],
  setModels(models) {
    set({ models });
  },
  setVendors(vendors) {
    set({ vendors });
  },
}));

export default useModelStore;
