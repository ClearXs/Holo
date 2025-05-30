import React from 'react';
import { Panel, PanelProvider, PanelRail } from './components/panel';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EditorProvider } from '@/components/blocksuite/EditorProvider';
import EditorContainer from '@/components/blocksuite/EditorContainer';
import Excalidraw from './components/excalidraw';
import { DocMode } from './type';

type Props = {
  mode: DocMode;
};

export default function BlockedEditor({ mode }: Props) {
  return (
    <div className='flex flex-row gap-2 w-full h-full'>
      <PanelProvider>
        <Panel side='left' className='h-full'>
          asdasd
        </Panel>
        <PanelRail />
      </PanelProvider>
      <ScrollArea className='flex-1'>
        {mode === 'page' && (
          <EditorProvider>
            <EditorContainer />
          </EditorProvider>
        )}
        {mode === 'canvas' && <Excalidraw />}
      </ScrollArea>
    </div>
  );
}
