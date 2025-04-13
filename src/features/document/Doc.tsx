'use client';

import { DataTable } from './components/data-table';
import DocumentsDialogs from './components/documents-dialogs';
import DocumentsPrimaryButtons from './components/documents-primary-buttons';
import DocumentsProvider, {
  DocumentsContextType,
} from './context/documents-context';
import React from 'react';
import { Doc } from '@/services/doc';
import useColumns from './components/columns';

interface DocumentsProps extends React.HTMLAttributes<HTMLElement> {
  docs: Doc[];
  refresh: DocumentsContextType['refresh'];
  loading: DocumentsContextType['loading'];
}

export default function Documents({
  docs,
  refresh,
  loading,
  ...props
}: DocumentsProps) {
  const columns = useColumns();
  return (
    <DocumentsProvider refresh={refresh} loading={loading}>
      <div {...props}>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
          <div>
            <h4 className='text-xl font-bold tracking-tight'>Documents</h4>
            <p className='text-sm text-muted-foreground'>
              Here&apos;s a list of your documents. can be power AI !
            </p>
          </div>
          <DocumentsPrimaryButtons />
        </div>
        <div className='flex-1 overflow-auto py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
          <DataTable data={docs} columns={columns} />
        </div>
      </div>
      <DocumentsDialogs />
    </DocumentsProvider>
  );
}
