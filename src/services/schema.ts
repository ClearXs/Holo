import R, { Filter, Page, Sort } from './type';

export type EntityColumnSchema = {
  name: string;
  column_type: string;
  is_required?: boolean;
  default_value?: string | null;
  description?: string | null;
};

export type EntitySchema = {
  model_name: string;
  columns?: EntityColumnSchema[] | null;
};

export type GraphSchema = {
  id: string;
  graph_schema?: EntitySchema | null;
  knowledge_id: string; // UUID as string in TypeScript
  create_at: number;
  create_by?: string | null;
};

export type GraphSchemaUpdate = {
  graph_schema?: EntitySchema | null;
};

const useQaApi = () => {
  const save = (schema: GraphSchema): Promise<R<boolean>> => {
    return fetch('/backend/schema/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(schema),
    }).then((res) => res.json());
  };

  const update = (schemaUpdate: GraphSchemaUpdate): Promise<R<boolean>> => {
    return fetch('/backend/schema/update', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(schemaUpdate),
    }).then((res) => res.json());
  };

  const page = (
    page: number,
    page_size: number,
    filters: Filter[] = [],
    sorts: Sort[] = []
  ): Promise<R<Page<GraphSchema>>> => {
    const url = `/backend/schema/page?page=${page}&page_size=${page_size}`;

    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ filters, sorts }),
    }).then((response) => response.json());
  };

  const list = (
    knowledge_id?: string,
    question?: string
  ): Promise<R<GraphSchema[]>> => {
    const params = new URLSearchParams({
      ...(knowledge_id ? { knowledge_id } : {}),
      ...(question ? { question } : {}),
    });

    return fetch(`/backend/schema/list?${params.toString()}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const deleted = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/schema/delete?id=${id}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const multiDeleted = (schema_ids: string): Promise<R<boolean>> => {
    return fetch(`/backend/schema/multi_delete`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(schema_ids),
    }).then((res) => res.json());
  };

  return {
    save,
    update,
    page,
    list,
    deleted,
    multiDeleted,
  };
};

export default useQaApi;
