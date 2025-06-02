import { ModelInfo, Vendor } from '@/services/llm';
import {
  IconBrandLine,
  IconImageInPicture,
  IconPlug,
  IconProps,
  IconReport,
  IconSpeakerphone,
  IconTool,
  IconVideo,
} from '@tabler/icons-react';
import React from 'react';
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
  color: string;
  value: Tag;
  icon: React.ComponentType<IconProps>;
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
};

type Action = {
  setModels: (models: ModelInfo[]) => void;
  setVendors: (vendors: Vendor[]) => void;
};

const useModelStore = create<State & Action>((set) => ({
  tags: [
    {
      color: '#1677ff',
      icon: IconBrandLine,
      value: 'chat',
      text: '🧠 chat generation',
      description: 'Chat-based interaction, supports multi-turn conversations.',
    },
    {
      color: '#52c41a',
      icon: IconPlug,
      value: 'embeddings',
      text: '🧩 embedding',
      description: 'Converts text into vectors for search, clustering, etc.',
    },
    {
      color: '#faad14',
      icon: IconTool,
      value: 'function',
      text: '🛠️ function calling',
      description:
        'Calls external tools/functions with structured input/output.',
    },
    {
      color: '#00abe7',
      icon: IconImageInPicture,
      value: 'image',
      text: '🖼️ image generation',
      description: 'Creates images from text prompts.',
    },
    {
      color: '#2b1aff',
      icon: IconVideo,
      value: 'vision',
      text: '🧾 video understanding',
      description:
        'Analyzes video content — supports captioning, OCR, Q&A, etc.',
    },
    {
      color: '#ac1aff',
      icon: IconReport,
      value: 'rerank',
      text: '📊 rerank',
      description: 'Reranks search results based on relevance using LLM.',
    },
    {
      color: '#1ac6ff',
      icon: IconSpeakerphone,
      value: 'speech',
      text: '🔊 speech',
      description: 'Synthesizes speech from text or transcribes audio.',
    },
  ],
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
