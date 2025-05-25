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
import ChunkSettingDrawer from './chunk-setting-drawer';
import useDocApi, { ChunkParams, PreviewResult } from '@/services/doc';
import { Separator } from '@/components/ui/separator';
import { ExtractionApi } from './common';
import { toast } from '@/hooks/use-toast';
import ChunkList from '@/features/chunk/components/chunk-list';
import { Chunk } from '@/services/chunk';
import useConfigStore from '@/store/config';
import { KnowledgeSettings } from '@/services/knowledge';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import QAPreview from './qa-preview';

const formSchema = z.object({
  text: z.string().min(1, 'Text must be at least 1 character.'),
  enable_qa: z.boolean().optional(),
  qa_num: z.number().optional(),
  qa_text_prompt: z.string().optional(),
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
  const [qaList, setQaList] = useState<PreviewResult['qa_list']>([]);

  const [data, setData] = useState<ChunkParams>({
    chunk_method: 'text',
    chunk_size: settings.chunk_size || 1024,
    chunk_overlap: settings.chunk_overlap || 100,
    separator: settings.separator || '\n',
    model: settings.model || 'gpt-4o',
    embeddings_model: settings.embeddings_model || 'text-embedding-ada-002',
    splitter: settings.splitter || 'sentence',
    keyword_prompt: config?.prompts?.keyword_extract_prompt,
    enable_qa: false,
    qa_num: 3,
    qa_text_prompt: config?.prompts?.qa_text_prompt,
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
      enable_qa: data.enable_qa,
      qa_num: data.qa_num,
      qa_text_prompt: config?.prompts?.qa_text_prompt,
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
            const data = res.data;
            setChunks(data.chunks);
            setQaList(data.qa_list);
          } else {
            toast({ variant: 'destructive', title: res.msg });
          }
        })
        .finally(() => setLoading(false));
    });
  };

  return (
    <ResizablePanelGroup direction='horizontal'>
      <ResizablePanel defaultSize={40}>
        <div className='flex flex-col gap-2 px-2 h-full'>
          <ScrollArea className='-mx-1 px-2 faded-bottom scroll-smooth'>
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
                <FormField
                  control={form.control}
                  name='enable_qa'
                  render={({ field }) => (
                    <FormItem className='flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm'>
                      <div className='space-y-0.5'>
                        <FormLabel>Enable question-answering</FormLabel>
                        <FormDescription>
                          Flag to turn question-answering (QA) feature on or
                          off.
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
                {form.getValues()['enable_qa'] && (
                  <FormField
                    control={form.control}
                    name='qa_num'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Q&A numbers</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder='Enter a chunk numbers'
                            type='number'
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                            value={field.value}
                          />
                        </FormControl>
                        <FormDescription>
                          Number of QA pairs or samples to retrieve or generate.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                {form.getValues()['enable_qa'] && (
                  <FormField
                    control={form.control}
                    name='qa_text_prompt'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Q&A Text prompt</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder='Enter a prompt'
                            style={{ height: '200px' }}
                            onChange={(e) => field.onChange(e.target.value)}
                            value={field.value}
                          />
                        </FormControl>
                        <FormDescription>
                          Text prompt used to generate or retrieve QA pairs.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </form>
            </Form>
          </ScrollArea>
          <div className='flex flex-col items-center justify-between w-full gap-2'>
            <Button
              size='sm'
              variant='outline'
              className='w-full'
              onClick={() => setOpenChunkSetting(true)}
            >
              <IconSettings />
              Chunks Setting
            </Button>
            <Button
              className='w-full'
              size='sm'
              form='text-form'
              type='submit'
              disabled={loading}
            >
              {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              <IconPresentation />
              Preview
            </Button>
          </div>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={60}>
        <div className='flex flex-col justify-center p-2 gap-2'>
          <span className='text-sm font-semibold'>Preview</span>
          <Separator />
          {chunks.length == 0 ? (
            <Empty
              content={
                <span className='text-sm'>
                  Click the 'Preview' button on the left to load the preview
                </span>
              }
            />
          ) : (
            <div className='flex flex-col gap-2'>
              <ChunkList chunks={chunks} />
              <Separator />
              <QAPreview qaList={qaList} />
            </div>
          )}
        </div>
      </ResizablePanel>

      <ChunkSettingDrawer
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
