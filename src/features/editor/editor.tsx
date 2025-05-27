import EditorContainer from '@/components/blocksuite/EditorContainer';
import { EditorProvider } from '@/components/blocksuite/EditorProvider';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { BookCopy } from 'lucide-react';
import { GraphQL } from 'developer-icons';

// Since client components get prerenderd on server as well hence importing
// the excalidraw stuff dynamically with ssr false

const ExcalidrawWrapper = dynamic(
  async () =>
    (await import('@/components/excalidraw/excalidraw-wrapper')).default,
  {
    ssr: false,
  }
);

type DocMode = 'page' | 'canvas';
type DocLayout = 'floating' | 'expanded';

export default function Editor() {
  const [mode, setMode] = useState<DocMode>('page');
  const [layout, setLayout] = useState<DocLayout>('floating');

  return (
    <div className=' flex-col gap-2 h-full w-full'>
      <header>
        <Button variant='ghost' onClick={() => setMode('page')}>
          <BookCopy />
        </Button>
        <Button variant='ghost' onClick={() => setMode('canvas')}>
          <GraphQL />
        </Button>
      </header>
      <ScrollArea className='max-h-24 w-full'>
        {mode === 'page' && (
          <EditorProvider>
            <EditorContainer />
          </EditorProvider>
        )}
        {mode === 'canvas' && <ExcalidrawWrapper />}
      </ScrollArea>
    </div>
  );
}
