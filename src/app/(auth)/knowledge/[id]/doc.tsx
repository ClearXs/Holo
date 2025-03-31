'use client';

import { Main } from '@/components/layout/main';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import useKnowledgeApi from '@/services/knowledge';
import { Slash } from 'lucide-react';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import useKnowledgeStore from './store';
import { useToast } from '@/hooks/use-toast';
import Documents from '@/features/document/Doc';
import SidebarNav, { SidebarNavProps } from '@/components/sidebar-nav';
import { GearIcon, ReaderIcon, TargetIcon } from '@radix-ui/react-icons';
import useDocApi, { type Doc } from '@/services/doc';

const documentSideNavItems: SidebarNavProps['items'] = [
  {
    key: 'Document',
    title: 'Document',
    icon: <ReaderIcon />,
  },
  {
    key: 'RetrievalTesting',
    title: 'Retrieval Testing',
    icon: <TargetIcon />,
  },
  {
    key: 'Settings',
    title: 'Settings',
    icon: <GearIcon />,
  },
];

export type DocProps = {
  knowledgeId: string;
};

const Doc: React.FC<DocProps> = ({ knowledgeId }) => {
  const knowledgeApi = useKnowledgeApi();
  const [loading, setLoading] = useState(false);

  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const setKnowledge = useKnowledgeStore((state) => state.setKnowledge);

  const { toast } = useToast();
  const [selectNavKey, setSelectNavKey] = useState('Document');

  useEffect(() => {
    setLoading(true);

    knowledgeApi
      .details(knowledgeId)
      .then((res) => {
        if (res.code === 200) {
          setKnowledge(res.data);
        }
      })
      .catch((err) =>
        toast({
          variant: 'destructive',
          title: 'Error',
          description: err.message,
        })
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <Main>
      <div className='mb-2 gap-x-4 space-y-2'>
        {loading === true ? (
          <></>
        ) : (
          <>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href='/knowledge'>Knowledge</Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>
                  <Slash />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/knowledge/${knowledge?.id}`}>
                      {knowledge?.name}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className='flex flex-1 flex-row overflow-hidden '>
              <aside className='top-0 lg:sticky lg:w-1/5'>
                <SidebarNav
                  items={documentSideNavItems}
                  selectKey={selectNavKey}
                  onSelectKey={setSelectNavKey}
                />
              </aside>
              <div className='flex w-full'>
                {selectNavKey === 'Document' && (
                  <AttachDataDocuments knowledgeId={knowledgeId} />
                )}
                {selectNavKey === 'RetrievalTesting' && <></>}
                {selectNavKey === 'Settings' && <></>}
              </div>
            </div>
          </>
        )}
      </div>
    </Main>
  );
};

const AttachDataDocuments: React.FC<{ knowledgeId: string }> = ({
  knowledgeId,
}) => {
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
      <Documents docs={docs} className='w-full' />
    </>
  );
};

export default Doc;
