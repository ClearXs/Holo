'use client';

import useDocApi, { Doc } from '@/services/doc';
import { useEffect, useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import useKnowledgeStore from '@/store/knowledge';
import Documents from '@/features/document/Doc';
import { Dock, DockIcon } from '@/components/magicui/dock';
import { IconRefresh } from '@tabler/icons-react';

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
    <>
      <Documents docs={docs} className='w-full p-2' refresh={loadData} />
      <Dock
        className='absolute bottom-2 right-2'
        iconSize={28}
        iconMagnification={40}
      >
        <DockIcon
          onClick={(e) => {
            e.stopPropagation();
            loadData();
          }}
        >
          <IconRefresh />
        </DockIcon>
      </Dock>
    </>
  );
}
