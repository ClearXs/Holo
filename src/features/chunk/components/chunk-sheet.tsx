import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { Chunk } from '@/services/chunk';
import { GridIcon } from '@radix-ui/react-icons';
import { getKeywords } from '../util/keyword';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconPlus, IconX } from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
import { useMemo, useState } from 'react';
import { Loader2, Save } from 'lucide-react';

export type ChunkSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  chunk: Chunk;
  edit?: boolean;
  onChange?: (chunk: Chunk) => Promise<boolean>;
  loadData?: () => void;
};

const ChunkSheet: React.FC<ChunkSheetProps> = ({
  chunk,
  onChange,
  edit = false,
  open,
  onOpenChange,
  loadData,
}) => {
  const [inputTag, setInputTag] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState('');
  const [currentChunk, setCurrentChunk] = useState<Chunk>({
    id: chunk.id,
    document: chunk.document,
    embedding: chunk.embedding,
    metadata: chunk.metadata,
  });
  const [loading, setLoading] = useState<boolean>(false);

  const keywords = useMemo<string[]>(() => {
    return getKeywords(currentChunk);
  }, [currentChunk]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className='h-full flex flex-col'>
        <SheetHeader className='flex flex-col gap-2'>
          <span className='text-xl text-foreground font-semibold'>Chunk</span>
          <div className='flex flex-row gap-2 items-center'>
            <label className='text-sm flex flex-row items-center gap-1'>
              <GridIcon />
              Chunk
            </label>
            <label className='text-xs text-background'>
              {currentChunk.document.length} characters
            </label>
          </div>
        </SheetHeader>
        <Textarea
          disabled={!edit}
          className='h-full'
          value={currentChunk.document}
          onChange={(e) => {
            const document = e.target.value;
            setCurrentChunk((old) => {
              return { ...old, document };
            });
          }}
        ></Textarea>
        <div className='flex flex-col gap-2 mt-auto'>
          <span className='text-foreground'>Keywords</span>
          <div className='flex flex-row gap-2 flex-wrap'>
            {keywords.map((keyword) => {
              return (
                <Badge key={keyword} variant='outline'>
                  {keyword}
                  {edit && (
                    <Button
                      variant='ghost'
                      size='icon'
                      className='h-4 w-4 p-0 hover:bg-transparent'
                      onClick={() => {
                        const newKeywords = getKeywords(currentChunk!).filter(
                          (k) => k !== keyword
                        );
                        const metadata = currentChunk!.metadata;
                        metadata['_keywords'] = JSON.stringify(newKeywords);
                        setCurrentChunk((old) => {
                          return { ...old, metadata };
                        });
                      }}
                    >
                      <IconX style={{ color: '[hsl(var(--destructive))]' }} />
                      <span className='sr-only'>remove tag</span>
                    </Button>
                  )}
                </Badge>
              );
            })}
          </div>
          {edit && (
            <>
              {inputTag ? (
                <div className='flex gap-2 items-center'>
                  <Input
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder='add tag'
                    autoFocus
                    className='w-40 h-8'
                  />
                  <Button
                    size='sm'
                    onClick={() => {
                      const newKeywords = [...keywords, inputValue];
                      const metadata = currentChunk!.metadata;
                      metadata['_keywords'] = JSON.stringify(newKeywords);
                      setCurrentChunk((old) => {
                        return { ...old, metadata };
                      });
                      setInputTag(false);
                      setInputValue('');
                    }}
                  >
                    Save
                  </Button>
                  <Button
                    size='sm'
                    variant='ghost'
                    onClick={() => {
                      setInputTag(false);
                      setInputValue('');
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <Button
                  variant='outline'
                  size='sm'
                  onClick={() => setInputTag(true)}
                  className='gap-1'
                >
                  <IconPlus />
                  Add Keyword
                </Button>
              )}
            </>
          )}
        </div>
        <Separator />
        <SheetFooter>
          {edit && (
            <div className='flex flex-row gap-2'>
              <Button
                size='sm'
                disabled={loading}
                onClick={async () => {
                  setLoading(true);
                  if (onChange) {
                    const r = await onChange(currentChunk);
                    if (r) {
                      onOpenChange(false);
                      loadData?.();
                    }
                  }
                  setLoading(false);
                }}
              >
                {loading ? (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                ) : (
                  <Save />
                )}
                Save Change
              </Button>
              <Button
                size='sm'
                onClick={() => onOpenChange(false)}
                variant='outline'
              >
                Cancel
              </Button>
            </div>
          )}
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
};

export default ChunkSheet;
