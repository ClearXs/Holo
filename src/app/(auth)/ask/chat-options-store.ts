import { ChatStoreOptions, ModelOptions } from '@/services/llm';
import { create } from 'zustand';

type Options = ModelOptions & ChatStoreOptions;

type State = {
  options: Options;
};

type Action = {
  setOptions: (options: Options) => void;
};

export const DEFAULT_OPTIONS: Options = {
  token_limit: 8,
  temperature: 0.1,
  max_tokens: 2000,
};

const useChatOptionsStore = create<State & Action>((set) => ({
  options: DEFAULT_OPTIONS,
  setOptions(options) {
    set({ options });
  },
}));

export default useChatOptionsStore;
