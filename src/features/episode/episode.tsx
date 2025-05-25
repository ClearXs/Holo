'use client';

import { DataTable } from './components/data-table';
import React, { useEffect } from 'react';
import useColumns from './components/columns';
import useEpisodeStore from './store';
import { toast } from '@/hooks/use-toast';
import useEpisodeApi from '@/services/episode';
import { Filter } from '@/services/type';
import EpisodePrimaryButtons from './components/episode-primary-buttons';
import EpisodeDialogs from './components/episode-dialogs';

type EpisodeTableProps = {
  knowledge_id?: string;
};

export default function EpisodeTable({ knowledge_id }: EpisodeTableProps) {
  const columns = useColumns();

  const EpisodeApi = useEpisodeApi();

  const pagination = useEpisodeStore((state) => state.pagination);
  const columnFilters = useEpisodeStore((state) => state.columnFilters);
  const sorting = useEpisodeStore((state) => state.sorting);
  const data = useEpisodeStore((state) => state.data);

  const setData = useEpisodeStore((state) => state.setData);
  const setTotal = useEpisodeStore((state) => state.setTotal);
  const setLoading = useEpisodeStore((state) => state.setLoading);

  const total = useEpisodeStore((state) => state.total);
  const refreshCount = useEpisodeStore((state) => state.refreshCount);

  const setKnowledgeId = useEpisodeStore((state) => state.setKnowledgeId);

  useEffect(() => {
    setKnowledgeId(knowledge_id);
  }, [knowledge_id]);

  useEffect(() => {
    setLoading(true);
    const filters: Filter[] = [...columnFilters];
    if (knowledge_id) {
      filters.push({ id: 'knowledge_id', value: knowledge_id!, op: '=' });
    }
    EpisodeApi.page(pagination.pageIndex, pagination.pageSize, filters, sorting)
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
          <h2 className='text-2xl font-bold tracking-tight'>Episode</h2>
          <p className='text-muted-foreground'>
            graph construction from ingestion of raw data units called episode.
          </p>
        </div>
        <EpisodePrimaryButtons />
      </div>
      <div className='-mx-4 flex-1 overflow-auto py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
        <DataTable data={data} total={total} columns={columns} />
      </div>
      <EpisodeDialogs />
    </>
  );
}
