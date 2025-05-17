'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { MessageCircleQuestion, Slash } from 'lucide-react';
import Link from 'next/link';
import useDocStore from '@/store/document';
import useKnowledgeStore from '@/store/knowledge';
import SidebarNav, { SidebarNavProps } from '@/components/sidebar-nav';
import {
  BookmarkIcon,
  GearIcon,
  ReaderIcon,
  TargetIcon,
} from '@radix-ui/react-icons';
import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  IconBrandDatabricks,
  IconChartBubbleFilled,
  IconSchema,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Separator } from '@/components/ui/separator';
import FileUploader from '@/components/viewer/file-uploader';

const documentSideNavItems: SidebarNavProps['items'] = [
  {
    key: 'documents',
    title: 'Documents',
    icon: <ReaderIcon />,
  },
  {
    key: 'schema',
    title: 'Schema',
    icon: <IconSchema />,
  },
  {
    key: 'retrieval-testing',
    title: 'Retrieval Testing',
    icon: <TargetIcon />,
  },
  {
    key: 'evaluation',
    title: 'Evaluation',
    icon: <BookmarkIcon />,
  },
  {
    key: 'QA',
    title: 'Q&A',
    icon: <MessageCircleQuestion />,
  },
  {
    key: 'visualization',
    title: 'Visualization',
    icon: <IconChartBubbleFilled />,
  },
  {
    key: 'settings',
    title: 'Settings',
    icon: <GearIcon />,
  },
];

type BreadcrumbNav = {
  link: string;
  name: string;
};

export default function KnowledgeLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [selectNavKey, setSelectNavKey] = useState('Documents');

  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const doc = useDocStore((state) => state.doc);
  const pathname = usePathname();
  const router = useRouter();

  const [breadcrumbNav, setBreadcrumbNav] = useState<
    (BreadcrumbNav | undefined)[]
  >(new Array<BreadcrumbNav>(4));

  const sideNav = useMemo(() => {
    return documentSideNavItems.filter((item) => {
      if (item.key === 'visualization' || item.key === 'schema') {
        if (knowledge?.category === 'graph') {
          return true;
        }
        return false;
      }

      return true;
    });
  }, [knowledge]);

  useEffect(() => {
    if (knowledge === undefined) {
      router.push('/knowledge');
    } else {
      const contentKey = pathname.split('/')[2];

      setBreadcrumbNav((old) => {
        const newNav = [...old];
        newNav[0] = {
          link: `/knowledge`,
          name: 'knowledge',
        };
        return newNav;
      });

      if (knowledge) {
        setBreadcrumbNav((old) => {
          const newNav = [...old];
          newNav[1] = {
            link: `/knowledge/documents`,
            name: knowledge.name,
          };
          return newNav;
        });
      } else if (knowledge === undefined) {
        setBreadcrumbNav((old) => {
          const newNav = [...old];
          newNav[1] = undefined;
          return newNav;
        });
      }

      if (contentKey) {
        const sideItem = documentSideNavItems.find(
          (item) => item.key === contentKey
        );
        setBreadcrumbNav((old) => {
          const newNav = [...old];
          newNav[2] = {
            link: `/knowledge/${contentKey}`,
            name: sideItem!.title,
          };
          return newNav;
        });

        setSelectNavKey(contentKey);
      } else if (contentKey === undefined) {
        setBreadcrumbNav((old) => {
          const newNav = [...old];
          newNav[2] = undefined;
          return newNav;
        });
      }

      if (contentKey && doc) {
        setBreadcrumbNav((old) => {
          const newNav = [...old];
          newNav[3] = {
            link: `/knowledge/${contentKey}/chunk`,
            name: doc!.name,
          };
          return newNav;
        });
      } else if (doc === undefined) {
        setBreadcrumbNav((old) => {
          const newNav = [...old];
          newNav[3] = undefined;
          return newNav;
        });
      }
    }
  }, [pathname]);

  return (
    knowledge && (
      <>
        <FileUploader className='flex flex-col gap-2 h-full'>
          <Breadcrumb className='px-2'>
            <BreadcrumbList>
              {breadcrumbNav.map((item, index) => {
                return (
                  item && (
                    <>
                      {index > 0 && (
                        <BreadcrumbSeparator>
                          <Slash />
                        </BreadcrumbSeparator>
                      )}
                      <BreadcrumbItem key={item.link}>
                        <BreadcrumbLink asChild>
                          <Link href={item.link}>{item.name}</Link>
                        </BreadcrumbLink>
                      </BreadcrumbItem>
                    </>
                  )
                );
              })}
            </BreadcrumbList>
          </Breadcrumb>
          <div className='flex flex-row h-full'>
            <aside className='top-0 lg:sticky lg:w-1/5 flex flex-col p-1'>
              <div className='flex flex-col gap-1 p-2'>
                <div className='flex flex-row gap-1'>
                  <IconBrandDatabricks />
                  <span className='text-xl font-semibold'>
                    {knowledge.name}
                  </span>
                </div>
                <span className='text-sm text-foreground truncate'>
                  {knowledge.description}
                </span>
                <span className='text-sm text-foreground truncate'>
                  {dayjs(knowledge.create_at).format('YYYY-MM-DD HH:mm:ss')}
                </span>
              </div>
              <Separator />
              <SidebarNav
                items={sideNav}
                selectKey={selectNavKey}
                onSelectKey={(key) => {
                  setSelectNavKey(key);
                  router.push(`/knowledge/${key}`);
                }}
              />
            </aside>
            {children}
          </div>
        </FileUploader>
      </>
    )
  );
}
