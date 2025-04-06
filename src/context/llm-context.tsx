import { ModelInfo } from '@/services/llm';
import { createContext, useContext, useMemo, useState } from 'react';

interface LLMContextType {
  modelInfos: ModelInfo[];
  setModelInfos: React.Dispatch<React.SetStateAction<ModelInfo[]>>;
}

interface Props {
  children: React.ReactNode;
}

export const LLMContext = createContext<LLMContextType | null>(null);

export const LLMProvider = ({ children }: Props) => {
  const [modelInfos, setModelInfos] = useState<ModelInfo[]>([]);

  const value = useMemo(
    () => ({
      modelInfos,
      setModelInfos,
    }),
    [modelInfos]
  );

  return <LLMContext.Provider value={value}>{children}</LLMContext.Provider>;
};

export const useLLM = () => {
  const llmContext = useContext(LLMContext);

  if (!llmContext) {
    throw new Error('useLLM has to be used within <LLMContext.Provider>');
  }

  return llmContext;
};
