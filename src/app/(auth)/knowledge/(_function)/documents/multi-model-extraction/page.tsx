'use client';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExtractionApi } from '@/features/extraction/components/common';
import DocInformationExtraction from '@/features/extraction/components/doc-information-extraction';
import MultiModalInformationExtraction from '@/features/extraction/components/multi-modal-information-extraction';
import PictureInformationExtraction from '@/features/extraction/components/picture-information-extraction';
import TextInformationExtraction from '@/features/extraction/components/text-information-extraction';
import { ChunkParams } from '@/services/doc';
import useKnowledgeStore from '@/store/knowledge';
import { IconBackspace } from '@tabler/icons-react';
import { SaveIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import SaveDialogForm from './save-dialog-form';

type ExtractionTarget = 'text' | 'doc' | 'picture' | 'multi-modal';

export default function MultiModelExtractionPage() {
  return <MultiModelExtractionPanel />;
}

const MultiModelExtractionPanel = () => {
  const [target, setTarget] = useState<ExtractionTarget>('text');
  const router = useRouter();

  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const [open, setOpen] = useState<boolean>(false);
  const [chunkParams, setChunkParams] = useState<ChunkParams | undefined>();

  const extractionApiRef = useRef<ExtractionApi>(null);

  return (
    <div className='p-2 flex flex-col gap-2 w-full h-full'>
      <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2 flex-shrink-0'>
        <div>
          <h4 className='text-xl font-bold tracking-tight'>
            Multi-Model-Extraction
          </h4>
          <p className='text-sm text-muted-foreground'>
            Multimodal AI service for processing text, images, audio, and video
            to extract, analyze, and summarize structured information.
          </p>
        </div>
        <div className='flex flex-row gap-2 ml-auto'>
          <Button
            size='sm'
            onClick={() => {
              extractionApiRef.current
                ?.getChunkParams()
                .then((chunk_params) => {
                  setChunkParams(chunk_params);
                  setOpen(true);
                });
            }}
          >
            <SaveIcon />
            Save & Process
          </Button>
          <Button size='sm' variant='outline' onClick={() => router.back()}>
            <IconBackspace />
            Cancel
          </Button>
        </div>
      </div>
      <Separator className='flex-shrink-0' />

      <Tabs
        value={target}
        className='w-full flex-1 flex flex-col'
        onValueChange={(value) => setTarget(value as ExtractionTarget)}
      >
        <TabsList className='grid w-full grid-cols-4 flex-shrink-0'>
          <TabsTrigger value='text' className='text-sm'>
            Text Information Extraction
          </TabsTrigger>
          <TabsTrigger value='doc'>Doc Information Extraction</TabsTrigger>
          <TabsTrigger value='picture'>
            Picture Information Extraction
          </TabsTrigger>
          <TabsTrigger value='multi-modal'>
            Multi-Modal Information Extraction
          </TabsTrigger>
        </TabsList>
        <TabsContent value='text' className='flex-1 mt-2 h-0'>
          <TextInformationExtraction
            settings={knowledge!.settings}
            getExtractionApi={(api) => (extractionApiRef.current = api)}
          />
        </TabsContent>
        <TabsContent value='doc' className='flex-1 mt-2 h-0'>
          <DocInformationExtraction
            settings={knowledge!.settings}
            getExtractionApi={(api) => (extractionApiRef.current = api)}
          />
        </TabsContent>
        <TabsContent value='picture' className='flex-1 mt-2 h-0'>
          <PictureInformationExtraction
            settings={knowledge!.settings}
            getExtractionApi={(api) => (extractionApiRef.current = api)}
          />
        </TabsContent>
        <TabsContent value='multi-modal' className='flex-1 mt-2 h-0'>
          <MultiModalInformationExtraction
            settings={knowledge!.settings}
            getExtractionApi={(api) => (extractionApiRef.current = api)}
          />
        </TabsContent>
      </Tabs>

      {chunkParams && (
        <SaveDialogForm
          open={open}
          knowledgeId={knowledge!.id}
          chunkParams={chunkParams}
          onOpenChange={setOpen}
          onSaveSuccess={() => router.back()}
        />
      )}
    </div>
  );
};
