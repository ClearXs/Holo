import { ModelInfo, Prompts, Vendor } from '@/services/llm';
import { create } from 'zustand';

export type Tag =
  | 'chat'
  | 'embeddings'
  | 'function'
  | 'image'
  | 'video'
  | 'vision'
  | 'rerank'
  | 'speech';

type ModelTag = {
  value: Tag;
  text: string;
  description?: string;
};

export type VendorModel = Vendor & {
  models: ModelInfo[];
};

type State = {
  models: ModelInfo[];
  vendors: Vendor[];
  tags: ModelTag[];
  prompts: Prompts;
};

type Action = {
  setModels: (models: ModelInfo[]) => void;
  setVendors: (vendors: Vendor[]) => void;
  setPrompts: (prompts: Prompts) => void;
};

const useModelStore = create<State & Action>((set) => ({
  tags: [
    {
      value: 'chat',
      text: '🧠 chat generation',
      description: 'Chat-based interaction, supports multi-turn conversations.',
    },
    {
      value: 'embeddings',
      text: '🧩 embedding',
      description: 'Converts text into vectors for search, clustering, etc.',
    },
    {
      value: 'function',
      text: '🛠️ function calling:',
      description:
        'Calls external tools/functions with structured input/output.',
    },
    {
      value: 'image',
      text: '🖼️ image generation',
      description: 'Creates images from text prompts.',
    },
    {
      value: 'vision',
      text: '🧾 image understanding',
      description: 'Analyzes images — supports captioning, OCR, Q&A, etc.',
    },
    {
      value: 'rerank',
      text: '📊 rerank',
      description: 'Reranks search results based on relevance using LLM.',
    },
    {
      value: 'speech',
      text: '🔊 speech',
      description: 'Synthesizes speech from text or transcribes audio.',
    },
  ],
  prompts: { keyword_extract_prompt: '' },
  models: [],
  vendors: [],
  setModels(models) {
    set({ models });
  },
  setVendors(vendors) {
    set({ vendors });
  },
  setPrompts(prompts) {
    set({ prompts });
  },
}));

export default useModelStore;
