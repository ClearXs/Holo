'use client';

import QATable from '@/features/qa/QA';
import useKnowledgeStore from '@/store/knowledge';

export default function QAPage() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);

  return (
    <div className='h-full w-full'>
      <QATable knowledge_id={knowledge?.id} />
    </div>
  );
}
