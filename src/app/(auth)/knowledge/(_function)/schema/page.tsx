'use client';

import SchemaTable from '@/features/schema/Schema';
import useKnowledgeStore from '@/store/knowledge';

export default function SchemaPage() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);

  return (
    <div className='w-full p-2'>
      <SchemaTable knowledge_id={knowledge?.id} />
    </div>
  );
}
