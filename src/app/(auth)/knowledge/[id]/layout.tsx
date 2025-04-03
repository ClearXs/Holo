'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Slash } from 'lucide-react';
import Link from 'next/link';
import useDocStore from '@/store/document';
import useKnowledgeStore from '@/store/knowledge';
import SidebarNav, { SidebarNavProps } from '@/components/sidebar-nav';
import { GearIcon, ReaderIcon, TargetIcon } from '@radix-ui/react-icons';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import useKnowledgeApi from '@/services/knowledge';
import useDocApi from '@/services/doc';
import { useToast } from '@/hooks/use-toast';
import { IconChecklist } from '@tabler/icons-react';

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
  {
    key: 'Evaluation',
    title: 'Evaluation',
    icon: <IconChecklist />,
  },
];

export default function DocumentLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [selectNavKey, setSelectNavKey] = useState('Document');
  const knowledgeApi = useKnowledgeApi();
  const docApi = useDocApi();

  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const setKnowledge = useKnowledgeStore((state) => state.setKnowledge);
  const doc = useDocStore((state) => state.doc);
  const setDoc = useDocStore((state) => state.setDoc);

  const pathname = usePathname();

  const { toast } = useToast();

  useEffect(() => {
    // /knowledge/3fa85f64-5717-4562-b3fc-2c963f66afa6/560f979a-32ef-4031-a723-b652ebb6b85e
    const pathSplits = pathname.split('/');

    const knowledgeId = pathSplits[2];
    const docId = pathSplits[3];

    if (knowledgeId) {
      knowledgeApi.details(knowledgeId).then((res) => {
        if (res.code === 200) {
          setKnowledge(res.data);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      });
    } else {
      setKnowledge(undefined);
    }

    if (knowledgeId && docId) {
      docApi.details(docId).then((res) => {
        if (res.code === 200) {
          setDoc(res.data);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      });
    } else if (docId === undefined) {
      setDoc(undefined);
    }
  }, [pathname]);

  return (
    <div>
      <div className='mb-2 gap-x-4 space-y-2'>
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href='/knowledge'>Knowledge</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            {knowledge !== undefined && (
              <>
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
              </>
            )}

            {knowledge !== undefined && doc !== undefined && (
              <>
                <BreadcrumbSeparator>
                  <Slash />
                </BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbLink asChild>
                    <Link href={`/knowledge/${knowledge.id}/${doc.id}`}>
                      {doc.name}
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
              </>
            )}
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
            {selectNavKey === 'Document' && <>{children}</>}
            {selectNavKey === 'RetrievalTesting' && <></>}
            {selectNavKey === 'Settings' && <></>}
          </div>
        </div>
      </div>
    </div>
  );
}
