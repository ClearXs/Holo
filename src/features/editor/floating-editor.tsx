import { useState } from 'react';
import { DocMode } from './type';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { IconMenu, IconUpload } from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EditorProvider } from '@/components/blocksuite/EditorProvider';
import EditorContainer from '@/components/blocksuite/EditorContainer';
import dynamic from 'next/dynamic';

type Props = {
  mode: DocMode;
};

const ExcalidrawWrapper = dynamic(
  async () =>
    (await import('@/components/excalidraw/excalidraw-wrapper')).default,
  {
    ssr: false,
  }
);

export default function FloatingEditor({ mode }: Props) {
  const [openSource, setOpenSource] = useState<boolean>(false);
  return (
    <div className='fixed h-full w-full'>
      <Collapsible
        open={openSource}
        onOpenChange={setOpenSource}
        className='absolute left-2 z-10 top-12'
      >
        <CollapsibleTrigger asChild>
          <Button variant='outline' size='sm'>
            <IconMenu />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent className='space-y-4'>
          <div className='h-[48vh] w-80 rounded-md border shadow-sm flex flex-col gap-1'>
            <header className='flex flex-row items-center p-1'>
              <h4 className='scroll-m-20 text-l font-semibold tracking-tight'>
                Source
              </h4>
              <Button size='sm' variant='ghost' className='ml-auto'>
                <IconUpload />
              </Button>
            </header>
            <Separator />

            <ScrollArea className='p-1'>
              <div>11</div>
            </ScrollArea>
          </div>
        </CollapsibleContent>
      </Collapsible>

      <Button
        variant='outline'
        size='sm'
        className='absolute right-0 z-10 bottom-12'
      >
        <IconMenu />
      </Button>
      <ScrollArea className='w-full h-full'>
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
