'use client';

import Schema from '@/features/graph-schema/graph-schema';
import useKnowledgeStore from '@/store/knowledge';

export default function SchemaPage() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);

  return (
    <div className='w-full p-2'>
      <Schema knowledge_id={knowledge!.id} />
    </div>
  );
}
