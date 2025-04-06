import Empty from '@/components/error/empty-data';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { Chunk } from '@/services/chunk';
import { GridIcon } from '@radix-ui/react-icons';

type ChunkListProps = React.ComponentProps<'div'> & {
  chunks: Chunk[];
};

export default function ChunkList({
  chunks,
  className,
  ...props
}: ChunkListProps) {
  return (
    <div className={cn('flex flex-col gap-4', className)} {...props}>
      {chunks.length > 0 ? (
        <>
          <div className='flex flex-row p-2 items-center'>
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
                      <label className='text-sm font-medium'>
                        Chunk {i + 1}
                      </label>
                    </div>
                    <label
                      htmlFor='terms1'
                      className='text-sm truncate font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 hover:underline cursor-pointer'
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
        </>
      ) : (
        <Empty />
      )}
    </div>
  );
}
