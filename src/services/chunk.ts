import R from './type';

const useChunkApi = () => {
  const list = (docId: string): Promise<R<Record<string, object>[]>> => {
    return fetch(`/backend/chunk/list?doc_id=${docId}`, {
      method: 'GET',
      headers: { 'content-type': 'json' },
    }).then((res) => {
      return res.json().then();
    });
  };

  return { list };
};

export default useChunkApi;
