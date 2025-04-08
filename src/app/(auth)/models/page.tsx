'use client';

import Models from '@/features/models/Models';
import useModelStore from '@/store/model';

export default function ModelsPage() {
  const models = useModelStore((state) => state.models) || [];
  return <Models models={models} />;
}
