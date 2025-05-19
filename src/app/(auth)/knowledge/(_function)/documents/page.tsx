'use client';

import useDocApi, { Doc } from '@/services/doc';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import useKnowledgeStore from '@/store/knowledge';
import Documents from '@/features/document/Doc';
import FileUploader from '@/components/file-uploader';

export default function DocumentPage() {
  const docApi = useDocApi();
  const [loading, setLoading] = useState<boolean>(false);
  const [docs, setDocs] = useState<Doc[]>([]);
  const { toast } = useToast();

  const knowledge = useKnowledgeStore((state) => state.knowledge);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    docApi
      .list(knowledge!.id)
      .then((res) => {
        if (res.code === 200) {
          setDocs(res.data);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <FileUploader
      className='w-full p-2'
      uploadFunction={(file, onProcess) => {
        return docApi.upload(knowledge!.id, [file]).then((res) => {
          if (res.code === 200) {
            onProcess(100);
            return {
              success: true,
              message: res.msg,
            };
          } else {
            throw new Error(res.msg);
          }
        });
      }}
      onUploadComplete={() => {
        loadData();
      }}
    >
      <Documents docs={docs} refresh={loadData} loading={loading} />
    </FileUploader>
  );
}
