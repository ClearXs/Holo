import R, { Filter, Page, Sort } from './type';

export type GraphSchema = {
  id: string;
  graph_schema?: Record<string, any> | null;
  knowledge_id: string; // UUID as string in TypeScript
  create_at: number;
  create_by?: string | null;
};

export type GraphSchemaSave = {
  graph_schema?: Record<string, any> | null;
  knowledge_id: string; // UUID as string in TypeScript
};

export type GraphSchemaUpdate = {
  id: string;
  graph_schema?: Record<string, any> | null;
};

const useGraphSchemaApi = () => {
  const save = (graph_schema: GraphSchemaSave): Promise<R<boolean>> => {
    return fetch('/backend/graph_schema/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(graph_schema),
    }).then((res) => res.json());
  };

  const update = (schemaUpdate: GraphSchemaUpdate): Promise<R<boolean>> => {
    return fetch('/backend/graph_schema/update', {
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
    const url = `/backend/graph_schema/page?page=${page}&page_size=${page_size}`;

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

    return fetch(`/backend/graph_schema/list?${params.toString()}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const deleted = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/graph_schema/delete?id=${id}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const multiDeleted = (schema_ids: string[]): Promise<R<boolean>> => {
    return fetch(`/backend/graph_schema/multi_delete`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(schema_ids),
    }).then((res) => res.json());
  };

  const to_json_schema = (
    knowledge_id: string,
    extraction_prompt: string,
    files: File[]
  ): Promise<R<Record<string, any>>> => {
    const formData = new FormData();
    formData.append('extraction_prompt', extraction_prompt);
    files.forEach((file) => {
      formData.append('files', file);
    });

    return fetch(
      `/backend/graph_schema/to_json_schema?knowledge_id=${knowledge_id}`,
      {
        method: 'POST',
        body: formData,
      }
    ).then((res) => res.json());
  };

  return {
    save,
    update,
    page,
    list,
    deleted,
    multiDeleted,
    to_json_schema,
  };
};

export default useGraphSchemaApi;
