import React from 'react';
import { Panel, PanelProvider, PanelRail } from './components/panel';
import { DocMode } from './type';
import GraphEditor from './components/graph';
import BlockEditor from './components/block';

type Props = {
  mode: DocMode;
};

export default function BlockedEditor({ mode }: Props) {
  return (
    <div className='flex flex-row gap-1 w-full h-full'>
      <PanelProvider>
        <Panel side='left' className='h-full bg-background'>
          asdasd
        </Panel>
        <PanelRail />
      </PanelProvider>
      {mode === 'page' && <BlockEditor />}
      {mode === 'canvas' && (
        <div className='flex-1 h-full'>
          <GraphEditor />
        </div>
      )}
    </div>
  );
}
