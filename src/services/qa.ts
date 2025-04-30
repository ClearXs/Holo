import R, { Filter, Page, Sort } from './type';

export type QA = {
  id?: string;
  question: string;
  answer: string;
  knowledge_id: string;
  source: 'human' | 'assistant';
  create_at?: number;
};

export type QAUpdate = {
  id: string;
  question: string;
  answer: string;
};

const useQaApi = () => {
  const save = (qa: QA): Promise<R<boolean>> => {
    return fetch('/backend/qa/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(qa),
    }).then((res) => res.json());
  };

  const update = (qaUpdate: QAUpdate): Promise<R<boolean>> => {
    return fetch('/backend/qa/update', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(qaUpdate),
    }).then((res) => res.json());
  };

  const page = (
    page: number,
    page_size: number,
    filters: Filter[] = [],
    sorts: Sort[] = []
  ): Promise<R<Page<QA>>> => {
    const url = `/backend/qa/page?page=${page}&page_size=${page_size}`;

    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ filters, sorts }),
    }).then((response) => response.json());
  };

  const list = (knowledge_id?: string, question?: string): Promise<R<QA[]>> => {
    const params = new URLSearchParams({
      ...(knowledge_id ? { knowledge_id } : {}),
      ...(question ? { question } : {}),
    });

    return fetch(`/backend/qa/list?${params.toString()}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const deleted = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/qa/delete?id=${id}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const multiDeleted = (qa_ids: string): Promise<R<boolean>> => {
    return fetch(`/backend/qa/multi_delete`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(qa_ids),
    }).then((res) => res.json());
  };

  const random = (limit: number): Promise<R<QA[]>> => {
    return fetch(`/backend/qa/random?limit=${limit}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  return {
    save,
    update,
    page,
    list,
    deleted,
    multiDeleted,
    random,
  };
};

export default useQaApi;
