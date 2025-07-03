import useLLMApi, { ModelInfo } from '@/services/llm';
import useModelStore from '@/store/model';
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';

interface LLMContextType {
  modelInfos: ModelInfo[];
  setModelInfos: React.Dispatch<React.SetStateAction<ModelInfo[]>>;
  refresh: () => Promise<void>;
}

interface Props {
  children: React.ReactNode;
}

export const LLMContext = createContext<LLMContextType | null>(null);

export const LLMProvider = ({ children }: Props) => {
  const [modelInfos, setModelInfos] = useState<ModelInfo[]>([]);
  const llmApi = useLLMApi();
  const setModels = useModelStore((state) => state.setModels);
  const setVendors = useModelStore((state) => state.setVendors);

  const refresh = useCallback(async () => {
    const vendorRes = await llmApi.listVendors();

    if (vendorRes.code === 200) {
      setVendors(vendorRes.data);
    }

    const modelRes = await llmApi.listModels();
    if (modelRes.code === 200) {
      setModels(modelRes.data);
    }
  }, []);

  const value = useMemo(
    () => ({
      modelInfos,
      setModelInfos,
      refresh,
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
