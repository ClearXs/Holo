'use client';

import React, { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import Documents from '@/features/document/Doc';
import useDocApi, { type Doc } from '@/services/doc';

export type DocProps = {
  knowledgeId: string;
};

const Doc: React.FC<DocProps> = ({ knowledgeId }) => {
  const docApi = useDocApi();
  const [loading, setLoading] = useState<boolean>(false);
  const [docs, setDocs] = useState<Doc[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    setLoading(true);
    docApi
      .list(knowledgeId)
      .then((res) => {
        if (res.code === 200) {
          setDocs(res.data);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Documents docs={docs} className='w-full p-2' />
    </>
  );
};

export default Doc;
