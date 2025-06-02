'use client';

import { useEffect, useState } from 'react';
import {
  IconAdjustmentsHorizontal,
  IconBook,
  IconDots,
  IconPlus,
  IconRefresh,
  IconSettings,
  IconSortAscendingLetters,
  IconSortDescendingLetters,
  IconTrash,
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import useKnowledgeApi, { Knowledge } from '@/services/knowledge';
import { useRouter } from 'next/navigation';
import { KnowledgeFormDrawer } from '@/features/knowledge/components/knowledge-form-drawer';
import Empty from '@/components/error/empty-data';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import KnowledgeDeleteDialog from '@/features/knowledge/components/knowledge-delete-dialog';
import useKnowledgeStore from '@/store/knowledge';
import dayjs from 'dayjs';
import CardSkeleton from '@/components/card-skeleton';
import { Badge } from '@/components/ui/badge';
import KnowledgeCreationDialog from '@/features/knowledge/components/knowledge-creation-dialog';

export default function Apps() {
  const [sort, setSort] = useState('ascending');
  const [searchTerm, setSearchTerm] = useState('');
  const knowledgeApi = useKnowledgeApi();
  const [knowledgeList, setKnowledgeList] = useState<Knowledge[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<'form' | 'delete' | 'creation' | undefined>(
    undefined
  );
  const [currentRow, setCurrentRow] = useState<Knowledge | undefined>(
    undefined
  );
  const setKnowledge = useKnowledgeStore((state) => state.setKnowledge);
  const router = useRouter();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    knowledgeApi
      .list()
      .then((res) => {
        setKnowledgeList(res.data);
      })
      .finally(() => setLoading(false));
  };

  const closeDialog = (open: boolean) => {
    if (open === false) {
      setOpen(undefined);
      setTimeout(() => {
        setCurrentRow(undefined);
      }, 500);
    }
  };

  return (
    <div className='px-4 py-6 peer-[.header-fixed]/header:mt-16 fixed-main flex flex-grow flex-col overflow-hidden'>
      <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Knowledge</h1>
          <p className='text-muted-foreground'>
            Here&apos;s a list of your existing knowledge
          </p>
        </div>
        <div className='flex gap-2'>
          <Button
            className='transition-all duration-200 hover:scale-105'
            size='sm'
            onClick={() => {
              setOpen('creation');
              setCurrentRow(undefined);
            }}
          >
            <IconPlus /> <span>Create</span>
          </Button>
        </div>
      </div>
      <div className='my-4 flex items-end justify-between sm:my-0 sm:items-center'>
        <div className='flex flex-col gap-4 sm:my-4 sm:flex-row'>
          <Input
            placeholder='Filter knowledge...'
            className='h-9 w-40 lg:w-[250px]'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className='flex flex-row gap-2'>
          <Button variant='outline' onClick={loadData}>
            <IconRefresh />
          </Button>
          <Select value={sort} onValueChange={setSort}>
            <SelectTrigger className='w-16'>
              <SelectValue>
                <IconAdjustmentsHorizontal size={18} />
              </SelectValue>
            </SelectTrigger>
            <SelectContent align='end'>
              <SelectItem value='ascending'>
                <div className='flex items-center gap-4'>
                  <IconSortAscendingLetters size={16} />
                  <span>Ascending</span>
                </div>
              </SelectItem>
              <SelectItem value='descending'>
                <div className='flex items-center gap-4'>
                  <IconSortDescendingLetters size={16} />
                  <span>Descending</span>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Separator className='shadow' />

      {loading === false && knowledgeList.length === 0 ? (
        <Empty />
      ) : (
        <ul className='faded-bottom no-scrollbar grid gap-4 overflow-auto pb-16 pt-4 md:grid-cols-2 lg:grid-cols-4'>
          {loading === true ? (
            <>
              <CardSkeleton />
            </>
          ) : (
            knowledgeList.map((knowledge) => (
              <li
                key={knowledge.name}
                className='rounded-lg border p-4 hover:shadow-md cursor-pointer'
                onClick={() => {
                  if (knowledge.category === 'default') {
                    router.push(`/knowledge/documents`);
                  } else if (knowledge.category === 'graph') {
                    router.push(`/knowledge/episode`);
                  }
                  setKnowledge(knowledge);
                }}
              >
                <div className='mb-2 flex items-center flex-row gap-2 w-full'>
                  <div
                    className={`flex size-10 items-center justify-center rounded-lg bg-muted p-2`}
                  >
                    <IconBook />
                  </div>
                  <div className='flex flex-col gap-1 w-full'>
                    <div className='flex items-center flex-row w-full'>
                      <label className='font-medium'>{knowledge.name}</label>
                      <label className='ml-auto'>
                        <Badge>{knowledge.category}</Badge>
                      </label>
                    </div>
                    <label className='text-[0.8rem] text-muted-foreground'>
                      {dayjs(knowledge.create_at).format('YYYY-MM-DD HH:mm:ss')}
                    </label>
                  </div>
                </div>
                <div>
                  <label className='text-sm mb-1 truncate'>
                    {knowledge.description}
                  </label>
                </div>
                <div className='flex flex-row'>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant='ghost'
                        className='ml-auto'
                        onClick={(e) => e.stopPropagation()}
                      >
                        <IconDots />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent>
                      <div className='flex flex-col gap-2'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpen('form');
                            setCurrentRow(knowledge);
                          }}
                        >
                          <IconSettings />
                          update
                        </Button>
                        <Button
                          variant='destructive'
                          size='sm'
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpen('delete');
                            setCurrentRow(knowledge);
                          }}
                        >
                          <IconTrash />
                          delete
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                </div>
              </li>
            ))
          )}
        </ul>
      )}

      <KnowledgeFormDrawer
        open={open === 'form'}
        onOpenChange={closeDialog}
        currentRow={currentRow}
        onFinish={() => {
          loadData();
          closeDialog(false);
        }}
      />

      <KnowledgeDeleteDialog
        open={open === 'delete'}
        onOpenChange={closeDialog}
        currentRow={currentRow}
        onFinish={() => {
          loadData();
          closeDialog(false);
        }}
      />

      <KnowledgeCreationDialog
        open={open === 'creation'}
        onOpenChange={closeDialog}
        onChoose={(type) => {
          setCurrentRow({ category: type } as Knowledge);
          setOpen('form');
        }}
      />
    </div>
  );
}
