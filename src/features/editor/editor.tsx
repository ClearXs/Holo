'use client';

import { useState } from 'react';
import {
  BlocksIcon,
  BookCopy,
  FlipHorizontalIcon,
  PanelLeft,
} from 'lucide-react';
import { GraphQL } from 'developer-icons';
import { IconArrowLeft } from '@tabler/icons-react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { DocLayout, DocMode } from './type';
import FloatingEditor from './floating-editor';
import { Button } from '@/components/ui/button';
import BlockedEditor from './blocked-editor';

export type Props = {
  onClose?: () => void;
};

export default function Editor({ onClose }: Props) {
  const [mode, setMode] = useState<DocMode>('page');
  const [layout, setLayout] = useState<DocLayout>('floating');

  return (
    <div className='flex flex-col h-full w-full relative'>
      <header className='flex flex-row items-center w-full z-10 px-2 py-1 bg-[hsl(var(--sidebar-background))]'>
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
        <ToggleGroup value={layout} type='single'>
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
        <Button
          data-sidebar='trigger'
          variant='ghost'
          size='icon'
          className='h-7 w-7 ml-auto'
        >
          <PanelLeft />
        </Button>
      </header>

      {layout === 'floating' && <FloatingEditor mode={mode} />}
      {layout === 'blocked' && <BlockedEditor mode={mode} />}
    </div>
  );
}
