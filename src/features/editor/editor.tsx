import EditorContainer from '@/components/blocksuite/EditorContainer';
import { EditorProvider } from '@/components/blocksuite/EditorProvider';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import { BlocksIcon, BookCopy, Divide, FlipHorizontalIcon } from 'lucide-react';
import { GraphQL } from 'developer-icons';
import { Toggle } from '@/components/ui/toggle';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { IconArrowLeft, IconMenu, IconUpload } from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { DocLayout, DocMode } from './type';
import FloatingEditor from './floating-editor';

const ExcalidrawWrapper = dynamic(
  async () =>
    (await import('@/components/excalidraw/excalidraw-wrapper')).default,
  {
    ssr: false,
  }
);

export type Props = {
  onClose?: () => void;
};

export default function Editor({ onClose }: Props) {
  const [mode, setMode] = useState<DocMode>('page');

  const [openSource, setOpenSource] = useState<boolean>(false);
  const [layout, setLayout] = useState<DocLayout>('floating');

  return (
    <div className='flex flex-col gap-2 h-full w-full relative'>
      <header className='flex flex-row items-center w-full z-100 px-2 py-1 bg-[hsl(var(--sidebar-background))]'>
        <div className='flex flex-row items-center gap-2'>
          <span className='flex flex-row '>
            <IconArrowLeft onClick={onClose} className='cursor-pointer' />
            xx idea
          </span>
          <ToggleGroup value={mode} type='single'>
            <ToggleGroupItem value='page' onClick={() => setMode('page')}>
              <BookCopy />
            </ToggleGroupItem>
            <ToggleGroupItem value='canvas' onClick={() => setMode('canvas')}>
              <GraphQL />
            </ToggleGroupItem>
          </ToggleGroup>
        </div>

        <ToggleGroup value={layout} type='single' className='ml-auto'>
          <ToggleGroupItem
            value='floating'
            onClick={() => setLayout('floating')}
          >
            <BlocksIcon />
          </ToggleGroupItem>
          <ToggleGroupItem value='blocked' onClick={() => setLayout('blocked')}>
            <FlipHorizontalIcon />
          </ToggleGroupItem>
        </ToggleGroup>
      </header>

      {layout === 'floating' && <FloatingEditor mode={mode} />}
    </div>
  );
}
