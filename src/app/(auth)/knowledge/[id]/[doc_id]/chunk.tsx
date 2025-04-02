'use client';

import { Main } from '@/components/layout/main';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import useChunkApi, { type Chunk } from '@/services/chunk';
import useDocStore from '@/store/document';
import { ArrowLeftIcon, GridIcon, PlusIcon } from '@radix-ui/react-icons';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { SettingsIcon } from 'lucide-react';
import { Input } from '@/components/ui/input';

export type ChunkProps = {
  docId: string;
};

const Chunk: React.FC<ChunkProps> = ({ docId }) => {
  const doc = useDocStore((state) => state.doc);
  const router = useRouter();
  const chunkApi = useChunkApi();
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    chunkApi.list(docId).then((res) => {
      if (res.code === 200) {
        setChunks(res.data);
      } else {
        toast({ variant: 'destructive', content: res.msg });
      }
    });
  }, []);

  return (
    <Main className='w-full h-full'>
      <div className='flex space-y-2'>
        <span className='truncate flex flex-row items-center gap-2'>
          <ArrowLeftIcon
            className='cursor-pointer'
            onClick={() => router.back()}
          />
          {doc?.name}
        </span>

        <div className='ml-auto flex flex-row gap-2'>
          <Button>
            <PlusIcon />
            Add Chunk
          </Button>
          <Button>
            <SettingsIcon />
          </Button>
        </div>
      </div>

      <div className='mt-4 flex flex-row gap-2'>
        <div className='flex flex-col gap-4 flex-[5]'>
          <div className='flex flex-row p-2'>
            <Checkbox id='all' />
            <label className='ml-2 font-bold text-sm'>
              {chunks.length} Chunks
            </label>

            <div className='ml-auto flex flex-row  items-center'>
              <Input placeholder='filter'></Input>
            </div>
          </div>
          {chunks.map((chunk, i) => {
            return (
              <>
                <div className='items-top flex space-x-2 hover:bg-slate-100 p-2'>
                  <Checkbox id={chunk.id} />
                  <div className='grid gap-3 leading-none'>
                    <div className='flex flex-row items-center gap-2'>
                      <GridIcon />
                      <label className='text-sm'>Chunk {i + 1}</label>
                    </div>
                    <label
                      htmlFor='terms1'
                      className='truncate font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 hover:underline cursor-pointer'
                    >
                      {chunk.document}
                    </label>

                    <div className='flex flex-row gap-2'>
                      {chunk.keywords?.map((keyword) => {
                        return (
                          <Badge
                            key={keyword}
                            variant='outline'
                            className='cursor-pointer'
                          >
                            #{keyword}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            );
          })}
          <div className='mt-auto'>
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious href='#' />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href='#'>1</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href='#' isActive>
                    2
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink href='#'>3</PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext href='#' />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
        <div className='flex-[1]'>
          <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
            Documents
          </h4>
          <div className='my-6 w-full overflow-y-auto'>
            <table className='w-full'>
              <thead>
                <tr className='m-0 border-t p-0 even:bg-muted'>
                  <th className='border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right'>
                    King's Treasury
                  </th>
                  <th className='border px-4 py-2 text-left font-bold [&[align=center]]:text-center [&[align=right]]:text-right'>
                    People's happiness
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className='m-0 border-t p-0 even:bg-muted'>
                  <td className='border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'>
                    Empty
                  </td>
                  <td className='border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'>
                    Overflowing
                  </td>
                </tr>
                <tr className='m-0 border-t p-0 even:bg-muted'>
                  <td className='border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'>
                    Modest
                  </td>
                  <td className='border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'>
                    Satisfied
                  </td>
                </tr>
                <tr className='m-0 border-t p-0 even:bg-muted'>
                  <td className='border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'>
                    Full
                  </td>
                  <td className='border px-4 py-2 text-left [&[align=center]]:text-center [&[align=right]]:text-right'>
                    Ecstatic
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Main>
  );
};

export default Chunk;
