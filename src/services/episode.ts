import R, { Filter, Page, Sort } from './type';

export type EpisodeMethod = 'text' | 'json' | 'message';

export type EpisodeParams = {
  method: EpisodeMethod;
  schema_id?: string;
  // when method = text or message
  text?: string;
  // when method = json
  json?: string;
  model: string;
  embeddings_model: string;
  rerank_model?: string | null;
};

export type Episode = {
  id: string;
  name: string;
  params: EpisodeParams;
  description?: string;
  knowledge_id: string;
  status: 'pending' | 'progress' | 'success' | 'error';
  error_msg: string;
  create_at: number;
  create_by?: string | null;
};

export type EpisodeSave = {
  name: string;
  knowledge_id: string;
  params: EpisodeParams;
  description?: string;
};

export type EpisodeUpdate = {
  id: string;
  name: string;
  knowledge_id: string;
  params: EpisodeParams;
  description?: string;
};

export type ExtractionFileContent = {
  name: string;
  summary: string;
  content: string;
};

const useEpisodeApi = () => {
  const save = (episode: EpisodeSave): Promise<R<boolean>> => {
    return fetch('/backend/episode/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(episode),
    }).then((res) => res.json());
  };

  const update = (episodeUpdate: EpisodeUpdate): Promise<R<boolean>> => {
    return fetch('/backend/episode/update', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(episodeUpdate),
    }).then((res) => res.json());
  };

  const page = (
    page: number,
    page_size: number,
    filters: Filter[] = [],
    sorts: Sort[] = []
  ): Promise<R<Page<Episode>>> => {
    const url = `/backend/episode/page?page=${page}&page_size=${page_size}`;

    return fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ filters, sorts }),
    }).then((response) => response.json());
  };

  const list = (
    knowledge_id?: string,
    question?: string
  ): Promise<R<Episode[]>> => {
    const params = new URLSearchParams({
      ...(knowledge_id ? { knowledge_id } : {}),
      ...(question ? { question } : {}),
    });

    return fetch(`/backend/episode/list?${params.toString()}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const deleted = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/episode/delete?id=${id}`, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const multiDeleted = (schema_ids: string[]): Promise<R<boolean>> => {
    return fetch(`/backend/episode/multi_delete`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(schema_ids),
    }).then((res) => res.json());
  };

  const extractFileContent = (
    files: File[],
    episode_params?: EpisodeParams
  ): Promise<R<ExtractionFileContent>> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    formData.append(
      'episode_params',
      (episode_params && JSON.stringify(episode_params)) || ''
    );

    return fetch(`/backend/episode/extract_file_content`, {
      method: 'POST',
      body: formData,
    }).then((res) => res.json());
  };

  const process = async (episode_id: string) => {
    const response = await fetch(`/backend/episode/process?id=${episode_id}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
    });
    return response.json();
  };

  return {
    save,
    update,
    page,
    list,
    deleted,
    multiDeleted,
    extractFileContent,
    process,
  };
};

export default useEpisodeApi;
