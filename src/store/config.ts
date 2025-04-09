import { Config } from '@/services/config';
import { create } from 'zustand';

type State = {
  config?: Config;
};

type Action = {
  setConfig: (config?: Config) => void;
};

const useConfigStore = create<State & Action>((set) => ({
  config: undefined,
  setConfig(config) {
    set({ config });
  },
}));

export default useConfigStore;
