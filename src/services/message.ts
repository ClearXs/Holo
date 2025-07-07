import R from './type';

export type Chat = {
  id: string;
  content: {
    role: 'user' | 'assistant' | 'system' | 'tool';
    content: [{ type: 'block_type'; text: string }];
  };
  format: string;
  parent_id: string;
};

const useChatApi = () => {
  const list = (thread_id: string): Promise<R<Chat[]>> => {
    const url = `/backend/v1/chat?thread_id=${thread_id}`;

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
