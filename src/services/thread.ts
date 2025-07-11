import R from './type';

export type Thread = {
  id: string;
  title: string;
  thread_metadata: Record<string, any>;
  last_message_at?: number;
  is_archived?: boolean;
  create_at?: number;
  create_by?: string;
};

export type ThreadUpdate = {
  id: string;
  title: string;
  last_message_at: number;
  thread_metadata: Record<string, any>;
  is_archived: boolean;
};

const useThreadApi = () => {
  const save = (thread: Thread): Promise<R<boolean>> => {
    return fetch('/backend/v1/thread', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(thread),
    }).then((res) => res.json());
  };

  const update = (threadUpdate: ThreadUpdate): Promise<R<boolean>> => {
    return fetch(`/backend/v1/threads?id=${threadUpdate.id}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(threadUpdate),
    }).then((res) => res.json());
  };

  const list = (
    limit?: number,
    is_archived?: boolean
  ): Promise<R<Thread[]>> => {
    let url = '/backend/v1/threads';

    if (limit) {
      url += `?limit=${limit}`;
    }
    if (is_archived) {
      url += limit
        ? `&is_archived=${is_archived}`
        : `?is_archived=${is_archived}`;
    }

    return fetch(url, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  const deleted = (id: string): Promise<R<boolean>> => {
    return fetch(`/backend/v1/threads?id=${id}`, {
      method: 'DELETE',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  return {
    save,
    update,
    list,
    deleted,
  };
};

export default useThreadApi;
