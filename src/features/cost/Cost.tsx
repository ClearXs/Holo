'use client';

import { DataTable } from './components/data-table';
import React from 'react';
import useColumns from './components/columns';

export default function Cost() {
  const columns = useColumns();
  return (
    <div>
      <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Cost</h2>
          <p className='text-muted-foreground'>
            Here&apos;s a list of all available modes.
          </p>
        </div>
      </div>
      <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
        <DataTable columns={columns} />
      </div>
    </div>
  );
}
