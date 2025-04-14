import { VectorQuery } from './retrieval_settings';
import R from './type';

export type KnowledgeSettings = {
  chunk_size: number;
  chunk_overlap: number;
  splitter: 'sentence' | 'token';
  separator?: string;
  model: string;
  embeddings_model: string;
};

export type Knowledge = {
  id: string;
  name: string;
  description: string;
  settings: KnowledgeSettings;
  create_at: number;
};

interface NodeWithScore {
  score: number;
  node: {
    node_id: string | null;
  };
}

export type QueryResult = {
  /**
   * The response text.
   */
  response: string | null;

  /**
   * List of source nodes with scores.
   */
  source_nodes: NodeWithScore[];

  /**
   * Optional metadata associated with the response.
   */
  metadata?: Record<string, object>;
};

const useKnowledgeApi = () => {
  const save = (knowledge: Knowledge): Promise<R<Knowledge>> => {
    return fetch('/backend/knowledge/save', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(knowledge),
    }).then((res) => {
      return res.json().then();
    });
  };

  const update = (knowledge: Knowledge): Promise<R<Knowledge>> => {
    return fetch('/backend/knowledge/update', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(knowledge),
    }).then((res) => {
      return res.json().then();
    });
  };

  const list = (): Promise<R<Knowledge[]>> => {
    return fetch('/backend/knowledge/list', {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const details = (id: string): Promise<R<Knowledge>> => {
    return fetch(`/backend/knowledge/details?id=${id}`, {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const deleted = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/knowledge/delete?id=${id}`, {
      method: 'DELETE',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  const updateSettings = (
    knowledge_id: string,
    settings: KnowledgeSettings
  ): Promise<R<Knowledge>> => {
    return fetch(`/backend/knowledge/update-settings?id=${knowledge_id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(settings),
    }).then((res) => {
      return res.json().then();
    });
  };

  const retrievalTesting = (
    knowledgeId: string,
    query: VectorQuery
  ): Promise<R<QueryResult>> => {
    return fetch(
      `/backend/knowledge/retrieval_testing?knowledgeId=${knowledgeId}`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(query),
      }
    ).then((res) => {
      return res.json().then();
    });
  };

  const retrieval = (
    knowledgeIds: string[],
    query: VectorQuery
  ): Promise<R<QueryResult>> => {
    return fetch(`/backend/knowledge/retrieval`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ knowledgeIds, query }),
    }).then((res) => {
      return res.json().then();
    });
  };

  return {
    save,
    update,
    list,
    details,
    deleted,
    updateSettings,
    retrieval,
    retrievalTesting,
  };
};

export default useKnowledgeApi;
