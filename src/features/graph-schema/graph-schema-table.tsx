'use client';

import { DataTable } from './components/data-table';
import React, { useEffect } from 'react';
import useColumns from './components/columns';
import useGraphSchemaStore from './store';
import { toast } from '@/hooks/use-toast';
import useSchemaApi from '@/services/graph-schema';
import { Filter } from '@/services/type';
import SchemaPrimaryButtons from './components/graph-schema-primary-buttons';
import SchemaDialogs from './components/graph-schema-dialogs';

type SchemaTableProps = {
  knowledge_id?: string;
};

export default function GraphSchemaTable({ knowledge_id }: SchemaTableProps) {
  const columns = useColumns();
  const schemaApi = useSchemaApi();

  // schema store
  const pagination = useGraphSchemaStore((state) => state.pagination);
  const columnFilters = useGraphSchemaStore((state) => state.columnFilters);
  const sorting = useGraphSchemaStore((state) => state.sorting);
  const data = useGraphSchemaStore((state) => state.data);
  const setData = useGraphSchemaStore((state) => state.setData);
  const setTotal = useGraphSchemaStore((state) => state.setTotal);
  const setLoading = useGraphSchemaStore((state) => state.setLoading);
  const total = useGraphSchemaStore((state) => state.total);
  const refreshCount = useGraphSchemaStore((state) => state.refreshCount);
  const setKnowledgeId = useGraphSchemaStore((state) => state.setKnowledgeId);

  useEffect(() => {
    setKnowledgeId(knowledge_id);
  }, [knowledge_id]);

  useEffect(() => {
    loadData();
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    sorting,
    columnFilters,
    refreshCount,
  ]);

  const loadData = () => {
    setLoading(true);
    const filters: Filter[] = [...columnFilters];
    if (knowledge_id) {
      filters.push({ id: 'knowledge_id', value: knowledge_id!, op: '=' });
    }
    schemaApi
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
  };

  return (
    <>
      <div className='mb-2 flex flex-wrap items-center justify-between space-y-2'>
        <div>
          <h2 className='text-2xl font-bold tracking-tight'>Schema</h2>
          <p className='text-muted-foreground'>
            Here&apos;s record all the graph json schema entries
          </p>
        </div>
        <SchemaPrimaryButtons />
      </div>
      <div className='-mx-4 flex-1 overflow-auto py-1 lg:flex-row lg:space-x-12 lg:space-y-0'>
        <DataTable data={data} total={total} columns={columns} />
      </div>
      <SchemaDialogs />
    </>
  );
}
