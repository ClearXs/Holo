import R from './type';

export type Chat = {
  id: string;
  content: {
    role: 'user' | 'assistant' | 'system' | 'tools';
    blocks: [{ type: 'block_type'; text: string }];
  };
  format: 'aui/v0';
  parent_id?: string;
};

const useChatApi = () => {
  const list = (thread_id: string): Promise<R<Chat[]>> => {
    const url = `/backend/v1/threads/${thread_id}/messages`;

    return fetch(url, {
      method: 'GET',
      headers: { 'content-type': 'application/json' },
    }).then((res) => res.json());
  };

  return {
    list,
  };
};

export default useChatApi;
