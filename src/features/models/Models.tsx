'use client';

import { DataTable } from './components/data-table';
import DocumentsDialogs from './components/models-dialogs';
import React from 'react';
import useColumns from './components/columns';
import ModelsProvider from './context/models-context';
import { ModelInfo } from '@/services/llm';

interface DocumentsProps extends React.HTMLAttributes<HTMLElement> {
  models: ModelInfo[];
}

export default function Documents({ models, ...props }: DocumentsProps) {
  const columns = useColumns();
  return (
    <ModelsProvider>
      <div {...props}>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Models</h2>
            <p className='text-muted-foreground'>
              Here&apos;s a list of all available modes.
            </p>
          </div>
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
          <DataTable data={models} columns={columns} />
        </div>
      </div>
      <DocumentsDialogs />
    </ModelsProvider>
  );
}
