'use client';

import { DataTable } from './components/data-table';
import React, { useEffect } from 'react';
import useColumns from './components/columns';
import useCostStore from './store';
import useCostApi from '@/services/cost';
import { toast } from '@/hooks/use-toast';

export default function Cost() {
  const columns = useColumns();

  const costApi = useCostApi();

  const pagination = useCostStore((state) => state.pagination);
  const columnFilters = useCostStore((state) => state.columnFilters);
  const sorting = useCostStore((state) => state.sorting);
  const data = useCostStore((state) => state.data);

  const setData = useCostStore((state) => state.setData);
  const setTotal = useCostStore((state) => state.setTotal);
  const setLoading = useCostStore((state) => state.setLoading);

  const total = useCostStore((state) => state.total);

  useEffect(() => {
    setLoading(true);
    costApi
      .page(pagination.pageIndex, pagination.pageSize, columnFilters, sorting)
      .then((res) => {
        if (res.code === 200) {
          setData(res.data.data);
          setTotal(res.data.total);
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: res.msg,
          });
        }
      })
      .finally(() => setLoading(false));
  }, [pagination.pageIndex, pagination.pageSize, sorting, columnFilters]);

  return (
    <div>
      <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Cost</h2>
          <p className='text-muted-foreground'>
            Here&apos;s record all the cost of LLM
          </p>
        </div>
      </div>
      <div className='-mx-4 flex-1 overflow-auto px-4 py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
        <DataTable data={data} total={total} columns={columns} />
      </div>
    </div>
  );
}
