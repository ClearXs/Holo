'use client';

import { Main } from '@/components/layout/main';
import { DataTable } from './components/data-table';
import { TasksDialogs } from './components/tasks-dialogs';
import { TasksPrimaryButtons } from './components/tasks-primary-buttons';
import TasksProvider from './context/tasks-context';
import React from 'react';
import { Doc } from '@/services/doc';
import useColumns from './components/columns';

interface DocumentsProps extends React.HTMLAttributes<HTMLElement> {
  docs: Doc[];
}

export default function Documents({ docs, ...props }: DocumentsProps) {
  const columns = useColumns();
  return (
    <TasksProvider>
      <Main {...props}>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Documents</h2>
            <p className='text-muted-foreground'>
              Here&apos;s a list of your documents. can be power AI !
            </p>
          </div>
          <TasksPrimaryButtons />
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
          <DataTable data={docs} columns={columns} />
        </div>
      </Main>
      <TasksDialogs />
    </TasksProvider>
  );
}
