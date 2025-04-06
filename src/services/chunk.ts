import R from './type';

export type Chunk = {
  id: string;
  document: string;
  metadata: Record<string, object>;
  keywords: string[];
};

const useChunkApi = () => {
  const list = (knowledge_id: string, docId: string): Promise<R<Chunk[]>> => {
    return fetch(
      `/backend/chunk/list?knowledge_id=${knowledge_id}&doc_id=${docId}`,
      {
        method: 'GET',
        headers: { 'content-type': 'json' },
      }
    ).then((res) => {
      return res.json().then();
    });
  };

  return { list };
};

export default useChunkApi;
