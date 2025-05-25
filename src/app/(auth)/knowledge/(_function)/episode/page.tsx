'use client';

import EpisodeTable from '@/features/episode/episode';
import useKnowledgeStore from '@/store/knowledge';

export default function EpisodePage() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);

  return (
    <div className='w-full p-2'>
      <EpisodeTable knowledge_id={knowledge?.id} />
    </div>
  );
}
