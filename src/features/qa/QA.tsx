'use client';

import { DataTable } from './components/data-table';
import React, { useEffect } from 'react';
import useColumns from './components/columns';
import useQAStore from './store';
import { toast } from '@/hooks/use-toast';
import useQaApi from '@/services/qa';
import { Filter } from '@/services/type';
import QAPrimaryButtons from './components/qa-primary-buttons';
import QADialogs from './components/qa-dialogs';

type QATableProps = {
  knowledge_id?: string;
};

export default function QATable({ knowledge_id }: QATableProps) {
  const columns = useColumns();

  const qaApi = useQaApi();

  const pagination = useQAStore((state) => state.pagination);
  const columnFilters = useQAStore((state) => state.columnFilters);
  const sorting = useQAStore((state) => state.sorting);
  const data = useQAStore((state) => state.data);

  const setData = useQAStore((state) => state.setData);
  const setTotal = useQAStore((state) => state.setTotal);
  const setLoading = useQAStore((state) => state.setLoading);

  const total = useQAStore((state) => state.total);
  const refreshCount = useQAStore((state) => state.refreshCount);

  const setKnowledgeId = useQAStore((state) => state.setKnowledgeId);

  useEffect(() => {
    setKnowledgeId(knowledge_id);
  }, [knowledge_id]);

  useEffect(() => {
    setLoading(true);
    const filters: Filter[] = [...columnFilters];
    if (knowledge_id) {
      filters.push({ id: 'knowledge_id', value: knowledge_id!, op: '=' });
    }
    qaApi
      .page(pagination.pageIndex, pagination.pageSize, filters, sorting)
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
      .catch((err) =>
        toast({
          variant: 'destructive',
          title: 'Error',
          description: err,
        })
      )
      .finally(() => setLoading(false));
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    sorting,
    columnFilters,
    refreshCount,
  ]);

  return (
    <>
      <div className='mb-2 flex flex-wrap items-center justify-between space-y-2'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Q&A</h2>
          <p className='text-muted-foreground'>
            Here&apos;s record all the Q&A entries
          </p>
        </div>
        <QAPrimaryButtons />
      </div>
      <div className='-mx-4 flex-1 overflow-auto py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
        <DataTable data={data} total={total} columns={columns} />
      </div>
      <QADialogs />
    </>
  );
}
