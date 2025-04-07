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
import { Skeleton } from '@/components/ui/skeleton';
import { Main } from '@/components/layout/main';
import { useRouter } from 'next/navigation';
import { KnowledgeFormDrawer } from '@/features/knowledge/components/knowledge-form-drawer';
import Empty from '@/components/error/empty-data';
import { Tooltip, TooltipContent } from '@/components/ui/tooltip';
import { TooltipTrigger } from '@radix-ui/react-tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import KnowledgeDeleteDialog from '@/features/knowledge/components/knowledge-delete-dialog';
import useKnowledgeStore from '@/store/knowledge';
import dayjs from 'dayjs';
import { useSidebar } from '@/components/ui/sidebar';

export default function Apps() {
  const [sort, setSort] = useState('ascending');
  const [searchTerm, setSearchTerm] = useState('');
  const knowledgeApi = useKnowledgeApi();
  const [knowledgeList, setKnowledgeList] = useState<Knowledge[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState<'form' | 'delete' | undefined>(undefined);
  const [currentRow, setCurrentRow] = useState<Knowledge | undefined>(
    undefined
  );
  const setKnowledge = useKnowledgeStore((state) => state.setKnowledge);
  const router = useRouter();
  const { state,toggleSidebar } = useSidebar();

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
    <Main>
      <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Knowledge</h1>
          <p className='text-muted-foreground'>
            Here&apos;s a list of your existing knowledge
          </p>
        </div>
        <div className='flex gap-2'>
          <Button onClick={() => setOpen('form')} variant='outline'>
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
          <Tooltip>
            <TooltipTrigger>
              <Button variant='outline' onClick={loadData}>
                <IconRefresh />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Refresh knowledge</p>
            </TooltipContent>
          </Tooltip>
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
              <Skeleton className='rounded-lg border p-4 hover:shadow-md'>
                <Skeleton className='mb-8 flex items-center justify-between' />
                <div className='mb-8 flex items-center justify-between'></div>
                <div>
                  <Skeleton className='mb-1 font-semibold' />
                </div>
              </Skeleton>
            </>
          ) : (
            knowledgeList.map((knowledge) => (
              <li
                key={knowledge.name}
                className='rounded-lg border p-4 hover:shadow-md cursor-pointer'
                onClick={() => {
                  router.push(`/knowledge/documents`);
                  setKnowledge(knowledge);
                  if (state === 'expanded') {
                    toggleSidebar();
                  }
                }}
              >
                <div className='mb-2 flex items-center flex-row gap-2'>
                  <div
                    className={`flex size-10 items-center justify-center rounded-lg bg-muted p-2`}
                  >
                    <IconBook />
                  </div>
                  <div className='flex flex-col gap-1'>
                    <label className='font-medium'>{knowledge.name}</label>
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
                  <div></div>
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
                          variant='ghost'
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
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpen('delete');
                            setCurrentRow(knowledge);
                          }}
                        >
                          <IconSettings />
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
    </Main>
  );
}
