'use client';

import { useToast } from '@/hooks/use-toast';
import useChunkApi, { type Chunk } from '@/services/chunk';
import useDocStore from '@/store/document';
import { PlusIcon } from '@radix-ui/react-icons';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { SettingsIcon } from 'lucide-react';
import useKnowledgeStore from '@/store/knowledge';
import { Doc } from '@/services/doc';
import dayjs from 'dayjs';
import ChunkList from '@/features/chunk/components/chunk-list';
import ChunkHeader from '@/features/chunk/components/chunk-header';

export default function ChunkPage() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const doc = useDocStore((state) => state.doc);
  const setDoc = useDocStore((state) => state.setDoc);
  const router = useRouter();
  const chunkApi = useChunkApi();
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (doc === undefined) {
      router.push('/knowledge/documents');
      return;
    }
    // 主要逻辑
    setLoading(true);
    chunkApi
      .list(knowledge!.id, doc.id)
      .then((res) => {
        if (res.code === 200) {
          setChunks(res.data);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  }, [knowledge]);

  useEffect(() => {
    const { isCleaningUp } = useDocStore.getState();
    return () => {
      if (!isCleaningUp) {
        useDocStore.getState().setCleaningUp(true);
        setTimeout(() => {
          setDoc(undefined);
          useDocStore.getState().setCleaningUp(false);
        }, 100);
      }
    };
  }, []);

  return <ChunkPanel doc={doc!} chunks={chunks} />;
}

type ChunkPanelProps = {
  doc: Doc;
  chunks: Chunk[];
};

const ChunkPanel: React.FC<ChunkPanelProps> = ({ doc, chunks }) => {
  const router = useRouter();
  const currentDoc = useMemo(() => doc, []);

  return (
    <div className='p-2 w-full h-full'>
      <ChunkHeader doc={currentDoc}>
        <div className='ml-auto flex flex-row gap-2'>
          <Button size='sm'>
            <PlusIcon />
            Add Chunk
          </Button>
          <Button size='sm'>
            <SettingsIcon />
          </Button>
        </div>
      </ChunkHeader>
      <div className='mt-4 flex flex-row gap-2'>
        <ChunkList
          className='flex-[5] overflow-y-auto max-h-[50%]'
          chunks={chunks}
        />
        <div className='flex-[1]'>
          <p className='scroll-m-20 text-lg font-semibold tracking-tight'>
            Documents
          </p>
          <div className='my-6 w-full overflow-y-auto'>
            <div className='grid grid-flow-row gap-2'>
              <div className='grid grid-flow-col'>
                <label className='text-sm flex-2'>name</label>
                <label className='truncate text-sm'>{currentDoc?.name}</label>
              </div>
              <div className='grid grid-flow-col'>
                <label className='text-sm flex-2'>create_at</label>
                <label className='truncate text-sm'>
                  {dayjs(currentDoc?.create_at).format('YYYY-MM-DD HH:mm:ss')}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
