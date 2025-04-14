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
import { Loader2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Empty from '@/components/error/empty-data';
import { IconPresentation, IconSettings } from '@tabler/icons-react';
import ChunkSettingDialog from './chunk-setting-dialog';
import useDocApi, { ChunkParams } from '@/services/doc';
import { Separator } from '@/components/ui/separator';
import { ExtractionApi } from './common';
import { toast } from '@/hooks/use-toast';
import ChunkList from '@/features/chunk/components/chunk-list';
import { Chunk } from '@/services/chunk';
import useConfigStore from '@/store/config';
import { KnowledgeSettings } from '@/services/knowledge';

const formSchema = z.object({
  text: z.string().min(1, 'Text must be at least 1 character.'),
});

type TextInformationExtractionForm = z.infer<typeof formSchema>;

type Props = {
  settings: KnowledgeSettings;
  getExtractionApi?: (api: ExtractionApi) => void;
};

const TextInformationExtraction: React.FC<Props> = ({
  getExtractionApi,
  settings,
}) => {
  const docApi = useDocApi();
  const [loading, setLoading] = useState(false);
  const [openChunkSetting, setOpenChunkSetting] = useState<boolean>(false);
  const config = useConfigStore((state) => state.config);
  const [chunks, setChunks] = useState<Chunk[]>([]);

  const [data, setData] = useState<ChunkParams>({
    chunk_method: 'text',
    chunk_size: settings.chunk_size || 1024,
    chunk_overlap: settings.chunk_overlap || 100,
    separator: settings.separator || '\n',
    model: settings.model || 'gpt-4o',
    embeddings_model: settings.embeddings_model || 'text-embedding-ada-002',
    splitter: settings.splitter || 'sentence',
    keyword_prompt: config?.prompts?.keyword_extract_prompt,
  });

  const api = useMemo<ExtractionApi>(() => {
    return {
      getChunkParams: async () => {
        const validation = await form.trigger();
        if (validation) {
          const values = form.getValues();
          return Promise.resolve({ ...data, ...values });
        } else {
          throw new Error('failed validation');
        }
      },
    };
  }, []);

  getExtractionApi?.(api);

  const form = useForm<TextInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      text: '',
    },
  });

  const onSubmit = () => {
    api.getChunkParams().then((chunkParams) => {
      setLoading(true);
      docApi
        .preview(chunkParams)
        .then((res) => {
          if (res.code === 200) {
            toast({ title: 'Preview loaded successfully', variant: 'default' });
            setChunks(res.data);
          } else {
            toast({ variant: 'destructive', title: res.msg });
          }
        })
        .finally(() => setLoading(false));
    });
  };

  return (
    <ResizablePanelGroup direction='horizontal'>
      <ResizablePanel defaultSize={35}>
        <div className='flex flex-col gap-2 p-2'>
          <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
            <Form {...form}>
              <form
                id='text-form'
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
          <Button size='sm' form='text-form' type='submit' disabled={loading}>
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            <IconPresentation />
            Preview Chunks
          </Button>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={65}>
        <div className='flex flex-col justify-center p-2 gap-2'>
          <span className='text-sm font-semibold'>Results</span>
          <Separator />
          {chunks.length == 0 ? (
            <Empty
              content={
                <span className='text-sm'>
                  Click the 'Preview Chunk' button on the left to load the
                  preview
                </span>
              }
            />
          ) : (
            <ChunkList chunks={chunks} />
          )}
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
