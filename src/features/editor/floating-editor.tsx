import { useState } from 'react';
import { DocMode } from './type';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EditorProvider } from '@/components/blocksuite/EditorProvider';
import EditorContainer from '@/components/blocksuite/EditorContainer';
import DraggableWrapper from '@/components/dragble-wrapper';
import { ChevronDown, Maximize, Minimize } from 'lucide-react';
import Excalidraw from './components/excalidraw';

type Props = {
  mode: DocMode;
};

export default function FloatingEditor({ mode }: Props) {
  const [isFullScreen, setIsFullScreen] = useState(false);

  return (
    <>
      <DraggableWrapper
        title='Knowledge Source'
        width='min-w-96'
        className='z-[100]'
        fullScreenWidth='60%'
        fullScreenHeight='auto'
        defaultPosition={{ x: 0, y: 100 }}
        onFullScreenChange={setIsFullScreen}
        maximizeButton={
          <Button variant='ghost' size='sm' className='rounded-md p-2'>
            {isFullScreen ? (
              <Minimize strokeWidth={3} className='size-4' />
            ) : (
              <Maximize strokeWidth={3} className='size-4' />
            )}
          </Button>
        }
        minimizeButton={
          <Button variant='ghost' size='sm' className='rounded-md p-2'>
            <ChevronDown strokeWidth={3} className='size-4' />
          </Button>
        }
      >
        <ScrollArea className='p-1'>
          <div>11</div>
        </ScrollArea>
      </DraggableWrapper>

      {mode === 'page' && (
        <EditorProvider>
          <EditorContainer />
        </EditorProvider>
      )}
      {mode === 'canvas' && (
        <div className='flex-1 h-full'>
          <Excalidraw />
        </div>
      )}
    </>
  );
}
