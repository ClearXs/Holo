import R from './type';

const useFileApi = () => {
  const upload = (files: File[]): Promise<R<string[]>> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    return fetch(`/backend/file/upload`, {
      method: 'POST',
      body: formData,
    }).then((res) => {
      if (!res.ok) {
        throw new Error('Failed to upload files');
      }
      return res.json();
    });
  };

  return { upload };
};

export default useFileApi;
