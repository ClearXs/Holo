'use client';

import { toast, useToast } from '@/hooks/use-toast';
import useChunkApi, { type Chunk } from '@/services/chunk';
import useDocStore from '@/store/document';
import { PlusIcon } from '@radix-ui/react-icons';
import { useRouter } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import useKnowledgeStore from '@/store/knowledge';
import { Doc } from '@/services/doc';
import ChunkList, {
  ChunkListApi,
} from '@/features/chunk/components/chunk-list';
import ChunkHeader from '@/features/chunk/components/chunk-header';
import { IconTrash } from '@tabler/icons-react';
import { Knowledge } from '@/services/knowledge';
import { ListSkeleton } from '@/components/list-skeleton';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import useFileApi from '@/services/file';
import PdfViewer from '@/components/pdf-viewer';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ChunkPage() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const doc = useDocStore((state) => state.doc);
  const setDoc = useDocStore((state) => state.setDoc);
  const router = useRouter();
  const chunkApi = useChunkApi();
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (doc === undefined) {
      router.push('/knowledge/documents');
      return;
    }
    loadData();
  }, [knowledge]);

  const loadData = () => {
    setLoading(true);
    chunkApi
      .list(knowledge!.id, doc!.id)
      .then((res) => {
        if (res.code === 200) {
          setChunks(res.data);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    return () => {
      setTimeout(() => {
        setDoc(undefined);
      }, 100);
    };
  }, []);

  return (
    <ChunkPanel
      knowledge={knowledge!}
      doc={doc!}
      chunks={chunks}
      loading={loading}
      loadData={loadData}
    />
  );
}

type ChunkPanelProps = {
  knowledge: Knowledge;
  doc: Doc;
  chunks: Chunk[];
  loading: boolean;
  loadData: () => void;
};

const ChunkPanel: React.FC<ChunkPanelProps> = ({
  knowledge,
  doc,
  chunks,
  loading,
  loadData,
}) => {
  const currentDoc = useMemo(() => doc, []);
  const chunkListApiRef = useRef<ChunkListApi | undefined>(null);
  const chunkApi = useChunkApi();
  const fileApi = useFileApi();
  const [file, setFile] = useState<File | undefined>(undefined);

  const chunkMethod = doc?.chunk_params.chunk_method;

  // useEffect(() => {
  //   async function loadFile() {
  //     if (chunkMethod === 'docs') {
  //       const docs = doc.chunk_params.docs!;
  //       const path = docs[0];
  //       try {
  //         const docFile = await fileApi.download(path);
  //         setFile(docFile);
  //       } catch (err) {
  //         toast({
  //           variant: 'destructive',
  //           title: 'Failed to load file',
  //           description:
  //             'Please check the file path or your network connection.',
  //         });
  //       }
  //     }
  //   }
  //   loadFile();
  // }, [doc.id]);

  return (
    <div className='p-2 w-full max-h-full'>
      <ChunkHeader doc={currentDoc}>
        <div className='ml-auto flex flex-row gap-2'>
          <Button size='sm'>
            <PlusIcon />
            Add Chunk
          </Button>
          <Button size='sm' variant='destructive'>
            <IconTrash />
            Delete
          </Button>
        </div>
      </ChunkHeader>

      <ResizablePanelGroup direction='horizontal' className='mt-2'>
        <ResizablePanel>
          <div className='p-2'>
            {loading ? (
              <ListSkeleton variant='with-checkbox' />
            ) : (
              <ChunkList
                className='flex-[5] overflow-y-auto max-h-[50%]'
                chunks={chunks}
                getChunkListApi={(api) => (chunkListApiRef.current = api)}
                edit
                loadData={loadData}
                onChange={(chunk) => {
                  return chunkApi
                    .update(knowledge.id, currentDoc.id, chunk)
                    .then((res) => {
                      if (res.code === 200 && res.data) {
                        toast({ title: 'Update Chunk Successful' });
                        return true;
                      } else {
                        toast({
                          variant: 'destructive',
                          title: 'Failed Update Chunk',
                          description: res.msg,
                        });
                        return false;
                      }
                    });
                }}
              />
            )}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel>
          <ScrollArea className='h-[20%]'>
            {chunkMethod === 'docs' && file !== undefined ? (
              <>
                <PdfViewer file={file}></PdfViewer>
              </>
            ) : (
              <SimplePDFViewerSkeleton />
            )}
          </ScrollArea>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};

interface SimplePDFViewerSkeletonProps {
  pageCount?: number;
  currentPage?: number;
  showPageNumbers?: boolean;
  showNavigation?: boolean;
  aspectRatio?: string;
  maxWidth?: string;
}

function SimplePDFViewerSkeleton({
  pageCount = 1,
  showPageNumbers = true,
  aspectRatio = '1/1.4', // Standard PDF aspect ratio
  maxWidth = 'max-w-2xl',
}: SimplePDFViewerSkeletonProps) {
  return (
    <div
      className='flex flex-col items-center'
      aria-label='PDF document loading'
    >
      {/* Document container */}
      <div
        className={`w-full ${maxWidth} rounded-md border bg-white p-4 shadow-sm`}
      >
        {/* Pages */}
        <div className='flex flex-col items-center gap-8'>
          {Array.from({ length: pageCount }).map((_, i) => (
            <div key={i} className='w-full'>
              <Skeleton
                className={`w-full rounded-md shadow-sm`}
                style={{ aspectRatio: aspectRatio }}
              />

              {/* Optional page number */}
              {showPageNumbers && (
                <div className='mt-2 text-center text-sm text-muted-foreground'>
                  Page {i + 1}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
