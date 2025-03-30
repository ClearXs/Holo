'use client';

import { useEffect, useState } from 'react';
import {
  IconAdjustmentsHorizontal,
  IconPlus,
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

const appText = new Map<string, string>([
  ['all', 'All Apps'],
  ['connected', 'Connected'],
  ['notConnected', 'Not Connected'],
]);

export default function Apps() {
  const [sort, setSort] = useState('ascending');
  const [appType, setAppType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const knowledgeApi = useKnowledgeApi();
  const [knowledgeList, setKnowledgeList] = useState<Knowledge[]>([]);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  useEffect(() => {
    setLoading(true);
    knowledgeApi
      .list()
      .then((res) => {
        setKnowledgeList(res.data);
      })
      .finally(() => setLoading(false));
  }, []);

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
          <Button>
            <span>Create</span> <IconPlus />
          </Button>
        </div>
      </div>
      <div className='my-4 flex items-end justify-between sm:my-0 sm:items-center'>
        <div className='flex flex-col gap-4 sm:my-4 sm:flex-row'>
          <Input
            placeholder='Filter apps...'
            className='h-9 w-40 lg:w-[250px]'
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Select value={appType} onValueChange={setAppType}>
            <SelectTrigger className='w-36'>
              <SelectValue>{appText.get(appType)}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='all'>All Apps</SelectItem>
              <SelectItem value='connected'>Connected</SelectItem>
              <SelectItem value='notConnected'>Not Connected</SelectItem>
            </SelectContent>
          </Select>
        </div>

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
      <Separator className='shadow' />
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
          knowledgeList.map((app) => (
            <li
              key={app.name}
              className='rounded-lg border p-4 hover:shadow-md cursor-pointer'
              onClick={() => {
                router.push(`/knowledge/${app.id}`);
              }}
            >
              <div className='mb-8 flex items-center justify-between'>
                <div
                  className={`flex size-10 items-center justify-center rounded-lg bg-muted p-2`}
                >
                  {app.name}
                </div>
              </div>
              <div>
                <h2 className='mb-1 font-semibold'>{app.name}</h2>
              </div>
            </li>
          ))
        )}
      </ul>
    </Main>
  );
}
