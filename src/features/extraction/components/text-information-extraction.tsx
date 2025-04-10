import { z } from 'zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Loader2, SaveIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Empty from '@/components/error/empty-data';
import { IconSettings } from '@tabler/icons-react';
import ChunkSettingDialog from './chunk-setting-dialog';
import { ChunkParams } from '@/services/doc';

const formSchema = z.object({
  text: z.string(),
});

type TextInformationExtractionForm = z.infer<typeof formSchema>;

const TextInformationExtraction = () => {
  const [loading, setLoading] = useState(false);
  const [openChunkSetting, setOpenChunkSetting] = useState<boolean>(false);

  const [data, setData] = useState<ChunkParams>({
    chunk_method: 'text',
    chunk_size: 1,
    chunk_overlap: 1000,
    model: 'gpt-4o',
    embeddings_model: 'text-embedding-ada-002',
    splitter: 'sentence',
  });

  const form = useForm<TextInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      text: '',
    },
  });

  const onSubmit = (data: TextInformationExtractionForm) => {};

  return (
    <ResizablePanelGroup direction='horizontal'>
      <ResizablePanel defaultSize={35}>
        <div className='flex flex-col gap-2 p-2'>
          <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
            <Form {...form}>
              <form
                id='documents-form'
                onSubmit={form.handleSubmit(onSubmit)}
                className='flex-1 space-y-5'
              >
                <FormField
                  control={form.control}
                  name='text'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>Text</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder='Enter a text'
                          onChange={(e) => field.onChange(e.target.value)}
                          value={field.value}
                        />
                      </FormControl>
                      <FormDescription>
                        Maximum length of each text chunk after splitting.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          </ScrollArea>
          <Button
            size='sm'
            variant='outline'
            onClick={() => setOpenChunkSetting(true)}
          >
            <IconSettings />
            Chunks Setting
          </Button>
          <Button
            size='sm'
            form='documents-form'
            type='submit'
            disabled={loading}
          >
            <SaveIcon />
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Save & Process
          </Button>
          <Button
            size='sm'
            form='documents-form'
            type='submit'
            disabled={loading}
          >
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Preview Chunks
          </Button>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={65}>
        <div className='flex flex-col justify-center p-2 gap-2'>
          <span className='text-sm font-semibold'>Results</span>
          <Empty
            content={
              <span className='text-sm'>
                Click the 'Preview Chunk' button on the left to load the preview
              </span>
            }
          />
        </div>
      </ResizablePanel>

      <ChunkSettingDialog
        params={data}
        open={openChunkSetting}
        onOpenChange={setOpenChunkSetting}
        onChange={(params) => {
          setData((pre) => {
            return { ...pre, ...params };
          });
        }}
      />
    </ResizablePanelGroup>
  );
};

export default TextInformationExtraction;
