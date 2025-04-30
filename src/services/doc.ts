import { Chunk } from './chunk';
import R, { Page } from './type';

export type ChunkParams = {
  chunk_method: 'picture' | 'text' | 'media' | 'docs';
  chunk_size: number;
  chunk_overlap: number;
  splitter: 'sentence' | 'token';
  separator?: string;
  model: string;
  embeddings_model: string;
  keyword_prompt?: string;
  text?: string;
  docs?: string[];
  recognition_docs_prompt?: string;
  pictures?: string[];
  recognition_picture_prompt?: string;
  medias?: string[];
  recognition_audio_prompt?: string;

  enable_qa?: boolean;
  qa_num?: number;
  qa_text_prompt?: string;
};

export type Doc = {
  id: string;
  name: string;
  create_at: number;
  chunk_params: ChunkParams;
  knowledge_id: string;
  status: 'pending' | 'success' | 'error';
  error_msg: string;
};

export type PreviewResult = {
  chunks: Chunk[];
  qa_list: { question: string; answer: string }[];
};

const useDocApi = () => {
  const add = (doc: Partial<Doc>): Promise<R<boolean>> => {
    return fetch('/backend/doc/add', {
      method: 'POST',
      body: JSON.stringify(doc),
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json().then());
  };

  const addAndProcess = (doc: Partial<Doc>): Promise<R<boolean>> => {
    return fetch('/backend/doc/add_and_process', {
      method: 'POST',
      body: JSON.stringify(doc),
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json().then());
  };

  const upload = (knowledgeId: string, files: File[]): Promise<R<boolean>> => {
    const body = new FormData();
    files.forEach((file) => body.append('files', file));
    return fetch(`/backend/doc/upload?knowledge_id=${knowledgeId}`, {
      method: 'POST',
      body: body,
    }).then((res) => res.json().then());
  };

  const update = (doc: Partial<Doc>): Promise<R<boolean>> => {
    return fetch(`/backend/doc/update`, {
      method: 'PUT',
      body: JSON.stringify(doc),
      headers: { 'content-type': 'application/json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const updateChunkParams = (
    doc_id: string,
    chunk_params: ChunkParams
  ): Promise<R<Doc>> => {
    return fetch(`/backend/doc/update_chunk_params?doc_id=${doc_id}`, {
      method: 'PUT',
      body: JSON.stringify(chunk_params),
      headers: { 'content-type': 'application/json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const deleteDoc = (docId: string): Promise<R<boolean>> => {
    return fetch(`/backend/doc/delete?doc_id=${docId}`, {
      method: 'DELETE',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const multiDeleteDoc = (docIds: string[]): Promise<R<boolean>> => {
    return fetch(`/backend/doc/multi_delete`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(docIds),
    }).then((res) => {
      return res.json().then();
    });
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

  const preview = (chunk_params: ChunkParams): Promise<R<PreviewResult>> => {
    return fetch(`/backend/doc/preview`, {
      method: 'POST',
      body: JSON.stringify(chunk_params),
      headers: { 'content-type': 'application/json' },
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

  return {
    add,
    addAndProcess,
    upload,
    update,
    updateChunkParams,
    deleteDoc,
    multiDeleteDoc,
    details,
    page,
    list,
    extract,
    retrieval,
    preview,
  };
};

export default useDocApi;
