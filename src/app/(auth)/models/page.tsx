'use client';

import { useLLM } from '@/context/llm-context';
import Models from '@/features/models/Models';

export default function ModelsPage() {
  const llm = useLLM();
  return <Models models={llm.modelInfos} />;
}
