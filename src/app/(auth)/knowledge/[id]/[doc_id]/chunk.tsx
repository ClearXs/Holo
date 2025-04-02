'use client';

import { Main } from '@/components/layout/main';
import { useToast } from '@/hooks/use-toast';
import useChunkApi from '@/services/chunk';
import useDocStore from '@/store/document';
import { ArrowLeftIcon, PinLeftIcon } from '@radix-ui/react-icons';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

export type ChunkProps = {
  docId: string;
};

const Chunk: React.FC<ChunkProps> = ({ docId }) => {
  const doc = useDocStore((state) => state.doc);
  const router = useRouter();

  const chunkApi = useChunkApi();

  const [chunk, setChunk] = useState<Record<string, object>[]>([]);

  const { toast } = useToast();

  useEffect(() => {
    chunkApi.list(docId).then((res) => {
      if (res.code === 200) {
        setChunk(res.data);
      } else {
        toast({ variant: 'destructive', content: res.msg });
      }
    });
  }, []);

  return (
    <Main className='w-full'>
      <div className='flex space-y-2'>
        <span className='truncate flex flex-row items-center gap-2'>
          <ArrowLeftIcon
            className='cursor-pointer'
            onClick={() => router.back()}
          />
          {doc?.name}
        </span>

        <div className='ml-auto'></div>
      </div>
    </Main>
  );
};

export default Chunk;
