'use client';

import { DataTable } from './components/data-table';
import VendorsDialogs from './components/vendors-dialogs';
import React from 'react';
import useColumns from './components/columns';
import ModelsProvider from './context/models-context';
import { Vendor } from '@/services/llm';

interface VendorsProps extends React.HTMLAttributes<HTMLElement> {
  vendors: Vendor[];
}

export default function Documents({ vendors, ...props }: VendorsProps) {
  const columns = useColumns();
  return (
    <ModelsProvider>
      <div {...props}>
        <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
          <div>
            <h2 className='text-2xl font-bold tracking-tight'>Vendors</h2>
            <p className='text-muted-foreground'>
              Here&apos;s a list of all vendors.
            </p>
          </div>
        </div>
        <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
          <DataTable data={vendors} columns={columns} />
        </div>
      </div>
      <VendorsDialogs />
    </ModelsProvider>
  );
}
