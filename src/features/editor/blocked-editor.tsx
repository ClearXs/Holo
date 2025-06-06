import React from 'react';
import { Panel, PanelProvider, PanelRail } from './components/panel';
import { DocMode } from './type';
import GraphEditor from './components/graph';
import BlockEditor from './components/block';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

type Props = {
  mode: DocMode;
};

export default function BlockedEditor({ mode }: Props) {
  return (
    <div className='flex flex-row gap-2 w-full h-full'>
      <PanelProvider>
        <Panel side='left' className='h-full bg-background'>
          <Card className='w-full h-full'>
            <CardHeader>
              <CardTitle>Knowledge Source</CardTitle>
              <CardDescription></CardDescription>
            </CardHeader>
            <CardContent>1123</CardContent>
            <CardFooter className='flex-col gap-2'></CardFooter>
          </Card>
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
