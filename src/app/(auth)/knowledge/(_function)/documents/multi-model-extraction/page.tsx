'use client';

import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import DocInformationExtraction from '@/features/extraction/components/doc-information-extraction';
import MultiModalInformationExtraction from '@/features/extraction/components/multi-modal-information-extraction';
import PictureInformationExtraction from '@/features/extraction/components/picture-information-extraction';
import TextInformationExtraction from '@/features/extraction/components/text-information-extraction';
import { IconBackspace } from '@tabler/icons-react';
import { SaveIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

type ExtractionTarget = 'text' | 'doc' | 'picture' | 'multi-modal';

export default function MultiModelExtractionPage() {
  return <MultiModelExtractionPanel />;
}

const MultiModelExtractionPanel = () => {
  const [target, setTarget] = useState<ExtractionTarget>('text');
  const router = useRouter();

  return (
    <div className='p-2 flex flex-col gap-2 w-full'>
      <div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 space-y-2'>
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
          <Button size='sm'>
            <SaveIcon />
            Save & Process
          </Button>
          <Button size='sm' variant='outline' onClick={() => router.back()}>
            <IconBackspace />
            Cancel
          </Button>
        </div>
      </div>
      <Separator />

      <Tabs value={target} className='w-full' onValueChange={setTarget}>
        <TabsList className='grid w-full grid-cols-4'>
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
        <TabsContent value='text'>
          <TextInformationExtraction />
        </TabsContent>
        <TabsContent value='doc'>
          <DocInformationExtraction />
        </TabsContent>
        <TabsContent value='picture'>
          <PictureInformationExtraction />
        </TabsContent>
        <TabsContent value='multi-modal'>
          {' '}
          <MultiModalInformationExtraction />
        </TabsContent>
      </Tabs>
    </div>
  );
};
