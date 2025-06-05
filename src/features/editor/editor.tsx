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
import BlockedEditor from './blocked-editor';
import { Panel, PanelProvider, PanelRail } from './components/panel';
import { Separator } from '@/components/ui/separator';

export type Props = {
  onClose?: () => void;
};

export default function Editor({ onClose }: Props) {
  const [mode, setMode] = useState<DocMode>('page');
  const [layout, setLayout] = useState<DocLayout>('floating');

  const [openAssistant, setOpenAssistant] = useState<boolean>(false);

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

        <div className='ml-auto flex flex-row gap-2 items-center'>
          <ToggleGroup value={layout} type='single'>
            <ToggleGroupItem
              value='floating'
              onClick={() => setLayout('floating')}
            >
              <BlocksIcon />
            </ToggleGroupItem>
            <ToggleGroupItem
              value='blocked'
              onClick={() => setLayout('blocked')}
            >
              <FlipHorizontalIcon />
            </ToggleGroupItem>
          </ToggleGroup>
          <div className='flex flex-row gap-1 w-full h-full'>
            <Separator orientation='vertical' />
            <ToggleGroup
              value={openAssistant === true ? 'assistant' : ''}
              type='single'
              onValueChange={() => {
                setOpenAssistant(!openAssistant);
              }}
            >
              <ToggleGroupItem
                value='assistant'
                className='h-7 w-7'
                variant='outline'
              >
                <PanelLeft />
              </ToggleGroupItem>
            </ToggleGroup>
          </div>
        </div>
      </header>

      <div className='flex flex-row items-center h-full w-full gap-1 bg-sidebar'>
        {layout === 'floating' && <FloatingEditor mode={mode} />}
        {layout === 'blocked' && <BlockedEditor mode={mode} />}
        {openAssistant && (
          <PanelProvider className='h-full'>
            <PanelRail direction='left' />
            <Panel side='right' className='h-full bg-background'>
              123
            </Panel>
          </PanelProvider>
        )}
      </div>
    </div>
  );
}
