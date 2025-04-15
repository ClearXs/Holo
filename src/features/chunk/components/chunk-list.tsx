import Empty from '@/components/error/empty-data';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Chunk } from '@/services/chunk';
import { GridIcon } from '@radix-ui/react-icons';
import { useEffect, useMemo, useState } from 'react';
import { getKeywords } from '../util/keyword';
import ChunkSheet, { ChunkSheetProps } from './chunk-sheet';

export type ChunkListApi = {
  getSelectChunks: () => Chunk[];
  getCurrentChunk: () => Chunk | undefined;
};

type CheckChunk = Chunk & { checked: boolean };

type ChunkListProps = Omit<React.ComponentProps<'div'>, 'onChange'> & {
  chunks: Chunk[];
  footer?: React.ReactNode;
  getChunkListApi?: (api: ChunkListApi) => void;
  edit?: boolean;
  onChange?: ChunkSheetProps['onChange'];
  loadData?: () => void;
};

export default function ChunkList({
  chunks,
  className,
  getChunkListApi,
  edit = false,
  onChange,
  loadData,
  ...props
}: ChunkListProps) {
  const [open, setOpen] = useState<boolean>(false);
  useEffect(() => {
    const initialData = chunks.map((chunk) => {
      return { ...chunk, checked: false };
    });
    setData(initialData);
  }, [chunks]);
  const [data, setData] = useState<CheckChunk[]>([]);
  const [selectChunk, setSelectChunk] = useState<Chunk | undefined>();

  const chunkListApi = useMemo<ChunkListApi>(() => {
    return {
      getSelectChunks() {
        return data.filter((chunk) => chunk.checked);
      },
      getCurrentChunk() {
        return selectChunk;
      },
    };
  }, [data]);

  getChunkListApi?.(chunkListApi);

  return (
    <div className={cn('flex flex-col gap-4', className)} {...props}>
      {data.length > 0 ? (
        <>
          <div className='flex flex-row p-2 items-center'>
            {edit && (
              <Checkbox
                id='all'
                onCheckedChange={(checked: boolean) => {
                  setData((oldData) =>
                    oldData.map((chunk) => {
                      return { ...chunk, checked };
                    })
                  );
                }}
              />
            )}
            <label className='ml-2 font-bold text-sm'>
              {data.length} Chunks
            </label>
            <div className='ml-auto flex flex-row  items-center'>
              {edit && <Input placeholder='filter'></Input>}
            </div>
          </div>
          {data.map((chunk, i) => {
            return (
              <>
                <div className='items-top flex flex-row items-baseline space-x-2 hover:bg-slate-100 p-2'>
                  {edit && (
                    <Checkbox
                      id={chunk.id}
                      value={chunk.checked}
                      onCheckedChange={(checked: boolean) => {
                        setData((oldData) =>
                          oldData.map((c) =>
                            c.id === chunk.id ? { ...c, checked } : c
                          )
                        );
                      }}
                    />
                  )}
                  <div className='grid gap-3 leading-none'>
                    <div className='flex flex-row items-center gap-2'>
                      <GridIcon />
                      <label className='text-sm font-medium'>
                        Chunk {i + 1}
                      </label>
                    </div>
                    <label
                      htmlFor='terms1'
                      className='text-sm truncate font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 hover:underline cursor-pointer'
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen(true);
                        setSelectChunk(chunk);
                      }}
                    >
                      {chunk.document}
                    </label>
                    <div className='flex flex-row gap-2'>
                      {getKeywords(chunk).map((keyword) => {
                        return (
                          <Badge
                            key={keyword}
                            variant='outline'
                            className='cursor-pointer'
                          >
                            {keyword}
                          </Badge>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </>
            );
          })}
          {selectChunk && (
            <ChunkSheet
              chunk={selectChunk}
              open={open}
              onOpenChange={(changed) => {
                if (changed === false) {
                  setSelectChunk(undefined);
                }
                setOpen(changed);
              }}
              edit={edit}
              onChange={onChange}
              loadData={loadData}
            />
          )}
        </>
      ) : (
        <Empty />
      )}
    </div>
  );
}
