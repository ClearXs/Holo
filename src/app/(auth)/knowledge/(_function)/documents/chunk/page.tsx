'use client';

import { toast, useToast } from '@/hooks/use-toast';
import useChunkApi, { type Chunk } from '@/services/chunk';
import useDocStore from '@/store/document';
import { PlusIcon } from '@radix-ui/react-icons';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import useKnowledgeStore from '@/store/knowledge';
import { Doc } from '@/services/doc';
import dayjs from 'dayjs';
import ChunkList, {
  ChunkListApi,
} from '@/features/chunk/components/chunk-list';
import ChunkHeader from '@/features/chunk/components/chunk-header';
import { Separator } from '@/components/ui/separator';
import { IconTrash } from '@tabler/icons-react';
import { Knowledge } from '@/services/knowledge';
import { ListSkeleton } from '@/components/list-skeleton';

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
    loadData();
  }, [knowledge]);

  const loadData = () => {
    setLoading(true);
    chunkApi
      .list(knowledge!.id, doc!.id)
      .then((res) => {
        if (res.code === 200) {
          setChunks(res.data);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    return () => {
      setTimeout(() => {
        setDoc(undefined);
      }, 100);
    };
  }, []);

  return (
    <ChunkPanel
      knowledge={knowledge!}
      doc={doc!}
      chunks={chunks}
      loading={loading}
      loadData={loadData}
    />
  );
}

type ChunkPanelProps = {
  knowledge: Knowledge;
  doc: Doc;
  chunks: Chunk[];
  loading: boolean;
  loadData: () => void;
};

const ChunkPanel: React.FC<ChunkPanelProps> = ({
  knowledge,
  doc,
  chunks,
  loading,
  loadData,
}) => {
  const currentDoc = useMemo(() => doc, []);
  const chunkListApiRef = useRef<ChunkListApi | undefined>(null);
  const chunkApi = useChunkApi();

  return (
    <div className='p-2 w-full h-full'>
      <ChunkHeader doc={currentDoc}>
        <div className='ml-auto flex flex-row gap-2'>
          <Button size='sm'>
            <PlusIcon />
            Add Chunk
          </Button>
          <Button size='sm' variant='destructive'>
            <IconTrash />
            Delete
          </Button>
        </div>
      </ChunkHeader>
      <div className='mt-4 flex flex-row gap-2'>
        {loading ? (
          <ListSkeleton variant='with-checkbox' />
        ) : (
          <ChunkList
            className='flex-[5] overflow-y-auto max-h-[50%]'
            chunks={chunks}
            getChunkListApi={(api) => (chunkListApiRef.current = api)}
            edit
            loadData={loadData}
            onChange={(chunk) => {
              return chunkApi
                .update(knowledge.id, currentDoc.id, chunk)
                .then((res) => {
                  if (res.code === 200 && res.data) {
                    toast({ title: 'Update Chunk Successful' });
                    return true;
                  } else {
                    toast({
                      variant: 'destructive',
                      title: 'Failed Update Chunk',
                      description: res.msg,
                    });
                    return false;
                  }
                });
            }}
          />
        )}
        <Separator orientation='vertical' />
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
