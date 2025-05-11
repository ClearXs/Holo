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
      return res.json();
    });
  };

  const download = (path: string): Promise<File> => {
    return fetch(`/backend/file/download?path=${encodeURIComponent(path)}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error('Failed to download file');
        }
        return res.blob();
      })
      .then((blob) => {
        const fileName = path.split('/').pop() || 'download';
        return new File([blob], fileName, { type: blob.type });
      });
  };

  const downloadImage = (filePath: string): Promise<R<string>> => {
    return fetch(`/backend/file/download_image?path=${filePath}`).then((res) =>
      res.json()
    );
  };

  return { upload, download, downloadImage };
};

export default useFileApi;
