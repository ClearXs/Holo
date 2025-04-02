import R, { Page } from './type';

export type Doc = {
  id: string;
  name: string;
  createAt: number;
  chunk_params: string;
  knowledgeId: string;
  status: 'pending' | 'success' | 'fail';
};

const useDocApi = () => {
  const upload = (knowledgeId: string, files: File[]): Promise<R<boolean>> => {
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    return fetch(`/backend/doc/upload?knowledge_id=${knowledgeId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: body,
    }).then((res) => res.json().then());
  };

  const details = (id: string): Promise<R<Doc>> => {
    return fetch(`/backend/doc/details?doc_id=${id}`, {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const page = (
    knowledgeId: string,
    page: number = 1,
    pageSize: number = 10,
    name?: string
  ): Promise<R<Page<Doc>>> => {
    return fetch(
      `/backend/doc/page?knowledge_id=${knowledgeId}&page=${page}&pageSize=${pageSize}&${
        name !== undefined ? `name=${name}` : ''
      }`,
      {
        method: 'GET',
        headers: { 'content-type': 'json' },
      }
    ).then((res) => {
      return res.json().then();
    });
  };

  const list = (knowledgeId: string, name?: string): Promise<R<Doc[]>> => {
    return fetch(
      `/backend/doc/list?knowledge_id=${knowledgeId}${
        name !== undefined ? `&name=${name}` : ''
      }`,
      {
        method: 'GET',
        headers: { 'content-type': 'json' },
      }
    ).then((res) => {
      return res.json().then();
    });
  };

  const extract = (docId: string): Promise<R<Record<string, object>[]>> => {
    return fetch(`/backend/doc/extract?doc_id=${docId}`, {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const retrieval = (
    docId: string,
    question: string,
    similarityTopK: number = 3,
    numChunksPerQuery: number = 5
  ): Promise<R<Record<string, object>[]>> => {
    return fetch(
      `/backend/doc/retrieval?doc_id=${docId}&question=${question}&similarity_top_k=${similarityTopK}&num_chunks_per_query=${numChunksPerQuery}`,
      {
        method: 'GET',
        headers: { 'content-type': 'json' },
      }
    ).then((res) => {
      return res.json().then();
    });
  };

  return { upload, details, page, list, extract, retrieval };
};

export default useDocApi;
