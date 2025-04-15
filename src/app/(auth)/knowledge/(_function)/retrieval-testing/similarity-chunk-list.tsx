import Empty from '@/components/error/empty-data';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import ChunkSheet, {
  ChunkSheetProps,
} from '@/features/chunk/components/chunk-sheet';
import { getKeywords } from '@/features/chunk/util/keyword';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { SimilarityChunk } from '@/services/chunk';
import useDocApi from '@/services/doc';
import useDocStore from '@/store/document';
import { GridIcon } from '@radix-ui/react-icons';
import { IconLogin2 } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type ChunkListProps = Omit<React.ComponentProps<'div'>, 'onChange'> & {
  chunks: SimilarityChunk[];
  footer?: React.ReactNode;
  onChange?: ChunkSheetProps['onChange'];
  loadData?: () => void;
};

export default function SimilarityChunkList({
  chunks,
  className,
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
  const [data, setData] = useState<SimilarityChunk[]>([]);
  const [selectChunk, setSelectChunk] = useState<SimilarityChunk | undefined>();

  const docApi = useDocApi();
  const setDoc = useDocStore((state) => state.setDoc);
  const router = useRouter();

  return (
    <div className={cn('flex flex-col gap-4', className)} {...props}>
      {data.length > 0 ? (
        <>
          <div className='flex flex-row p-2 items-center'>
            <label className='ml-2 font-bold text-sm'>
              {data.length} Chunks
            </label>
          </div>
          {data.map((chunk, i) => {
            return (
              <>
                <div className='items-top flex flex-row items-baseline space-x-2 p-2'>
                  <div className='grid gap-3 leading-none w-full'>
                    <div className='flex flex-row items-center gap-2 w-full'>
                      <GridIcon />
                      <label className='text-xs font-medium'>
                        Chunk {i + 1}
                      </label>
                      <Badge variant='secondary' className='ml-auto'>
                        Similarity: {chunk.similarity}
                      </Badge>

                      <Tooltip>
                        <TooltipTrigger>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => {
                              docApi
                                .details(chunk.metadata['_doc_id'])
                                .then((res) => {
                                  if (res.code === 200) {
                                    setDoc(res.data);
                                    router.push('/knowledge/documents/chunk');
                                  } else {
                                    toast({
                                      title: 'Error',
                                      description: res.msg,
                                      variant: 'destructive',
                                    });
                                  }
                                });
                            }}
                          >
                            <IconLogin2 />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>Open Document Chunk</TooltipContent>
                      </Tooltip>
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
                    {i < chunks.length && <Separator />}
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
