import R from './type';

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

  return { save, update, list, details, deleted };
};

export type Knowledge = {
  id: string;
  name: string;
  description: string;
  create_at: number;
};

export default useKnowledgeApi;
