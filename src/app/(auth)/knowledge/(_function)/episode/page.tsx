'use client';

import FileUploader from '@/components/file-uploader';
import EpisodeTable from '@/features/episode/episode';
import useKnowledgeStore from '@/store/knowledge';

export default function EpisodePage() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);

  return (
    <FileUploader className='w-full p-2'>
      <EpisodeTable knowledge_id={knowledge?.id} />
    </FileUploader>
  );
}
