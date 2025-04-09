'use client';

import { DataTable } from './components/data-table';
import VendorsDialogs from './components/vendors-dialogs';
import React from 'react';
import useColumns from './components/columns';
import ModelsProvider from './context/models-context';
import { Vendor } from '@/services/llm';
import { ScrollArea } from '@/components/ui/scroll-area';

interface VendorsProps {
  vendors: Vendor[];
}

export default function Vendors({ vendors }: VendorsProps) {
  const columns = useColumns();
  return (
    <ModelsProvider>
      <ScrollArea className='faded-bottom scroll-smooth h-[28rem]'>
        <DataTable data={vendors} columns={columns} />
      </ScrollArea>
      <VendorsDialogs />
    </ModelsProvider>
  );
}
