'use client';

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
import {
  IconFileTypeCsv,
  IconFileTypeDocx,
  IconFileTypeHtml,
  IconFileTypePdf,
  IconFileTypePpt,
  IconFileTypeTxt,
  IconInfoCircle,
  IconMarkdown,
  IconPresentation,
  IconSettings,
} from '@tabler/icons-react';
import ChunkSettingDrawer from './chunk-setting-drawer';
import useDocApi, { ChunkParams, PreviewResult } from '@/services/doc';
import {
  Dropzone,
  DropZoneArea,
  DropzoneDescription,
  DropzoneFileList,
  DropzoneFileListItem,
  DropzoneMessage,
  DropzoneRemoveFile,
  DropzoneTrigger,
  useDropzone,
} from '@/components/ui/dropzone';
import { CloudUploadIcon, Trash2Icon } from 'lucide-react';
import useFileApi from '@/services/file';
import { Tooltip, TooltipContent } from '@/components/ui/tooltip';
import { TooltipTrigger } from '@radix-ui/react-tooltip';
import useConfigStore from '@/store/config';
import { ExtractionApi } from './common';
import { toast } from '@/hooks/use-toast';
import ChunkList from '@/features/chunk/components/chunk-list';
import { Chunk } from '@/services/chunk';
import { KnowledgeSettings } from '@/services/knowledge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import QAPreview from './qa-preview';

const formSchema = z.object({
  docs: z.array(z.string()).min(1, 'at least one file'),
  recognition_docs_prompt: z.string(),
  enable_qa: z.boolean().optional(),
  qa_num: z.number().optional(),
  qa_text_prompt: z.string().optional(),
});

type DocInformationExtractionForm = z.infer<typeof formSchema>;

type Props = {
  settings: KnowledgeSettings;
  getExtractionApi?: (api: ExtractionApi) => void;
};

const DocInformationExtraction: React.FC<Props> = ({
  getExtractionApi,
  settings,
}) => {
  const config = useConfigStore((state) => state.config);
  const [loading, setLoading] = useState(false);
  const [openChunkSetting, setOpenChunkSetting] = useState<boolean>(false);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [qaList, setQaList] = useState<PreviewResult['qa_list']>([]);
  const docApi = useDocApi();

  const fileApi = useFileApi();

  const [data, setData] = useState<ChunkParams>({
    chunk_method: 'docs',
    chunk_size: settings.chunk_size || 1024,
    chunk_overlap: settings.chunk_overlap || 100,
    model: settings.model || 'gpt-4o',
    embeddings_model: settings.embeddings_model || 'text-embedding-ada-002',
    splitter: settings.splitter || 'sentence',
    separator: settings.separator || '\n',
    keyword_prompt: config?.prompts?.keyword_extract_prompt,
    docs: [],
    recognition_docs_prompt: config?.prompts?.recognition_docs_prompt,
    enable_qa: false,
    qa_num: 3,
    qa_text_prompt: config?.prompts?.qa_text_prompt,
  });

  const form = useForm<DocInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      docs: [],
      recognition_docs_prompt: data.recognition_docs_prompt || '',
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
            toast({
              title: 'Preview loaded successfully',
              variant: 'default',
            });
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

  const dropzone = useDropzone({
    onDropFile: async (file: File) => {
      const r = await fileApi.upload([file]);

      const status = r.code === 200 ? 'success' : 'error';
      if (status == 'error') {
        return { status: 'error', error: r.msg };
      }

      const docs = form.getValues('docs');
      const doc = r.data[0];
      docs.push(doc);
      form.setValue('docs', docs);
      return { status: 'success', result: doc };
    },
    onRemoveFile(id) {
      const fileStatuses = dropzone.fileStatuses;
      const findStatus = fileStatuses.find((file) => file.id !== id);
      if (findStatus) {
        const docs = form.getValues('docs');
        const newDocs = docs.filter((doc) => doc !== findStatus.result);
        form.setValue('docs', newDocs);
      }
    },
    validation: {
      accept: {
        'text/plain': ['.txt'],
        'text/markdown': ['.md'],
        'application/pdf': ['.pdf'],
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
          ['.docx'],
        'application/vnd.openxmlformats-officedocument.presentationml.presentation':
          ['.pptx'],
        'application/epub+zip': ['.epub'],
        'text/html': ['.html', '.htm'],
        'application/json': ['.json'],
        'text/csv': ['.csv'],
      },
      maxSize: 1000 * 1024 * 1024,
      maxFiles: 3,
    },
  });

  const api = useMemo<ExtractionApi>(() => {
    return {
      getChunkParams: async () => {
        const validate = await form.trigger();
        if (validate) {
          const files = dropzone.fileStatuses.values();
          const docs: string[] = files
            .filter((file) => file.status === 'success')
            .map((file) => file.result)
            .toArray();
          const values = form.getValues();
          return Promise.resolve({ ...data, ...values, docs });
        } else {
          throw new Error('failed validation');
        }
      },
    };
  }, [dropzone.fileStatuses]);

  getExtractionApi?.(api);

  return (
    <ResizablePanelGroup direction='horizontal'>
      <ResizablePanel defaultSize={40} minSize={20}>
        <div className='flex flex-col h-full'>
          <ScrollArea className='h-[calc(100vh-300px)]'>
            <div className='px-2 w-full flex flex-col gap-2 pb-4 min-h-0'>
              <Form {...form}>
                <form
                  id='doc-form'
                  onSubmit={form.handleSubmit(onSubmit)}
                  className='px-3'
                >
                  <FormField
                    control={form.control}
                    name='docs'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Documents</FormLabel>
                        <FormControl>
                          <div className='not-prose flex flex-col gap-4'>
                            <Dropzone {...dropzone}>
                              <div>
                                <div className='flex justify-between'>
                                  <DropzoneDescription>
                                    Please select up to 3 files
                                  </DropzoneDescription>
                                  <DropzoneMessage />
                                </div>
                                <DropZoneArea>
                                  <DropzoneTrigger className='flex flex-col items-center gap-4 bg-transparent p-10 text-center text-sm'>
                                    <CloudUploadIcon className='size-8' />
                                    <div className='p-2'>
                                      <p className='font-semibold'>
                                        Upload Files
                                      </p>
                                      <p className='text-sm text-muted-foreground'>
                                        Click here or drag and drop to upload
                                      </p>
                                    </div>
                                  </DropzoneTrigger>
                                </DropZoneArea>
                              </div>
                              <DropzoneFileList className='grid gap-3 p-0 md:grid-cols-2 lg:grid-cols-3'>
                                {dropzone.fileStatuses.map((file) => (
                                  <DropzoneFileListItem
                                    className='overflow-hidden rounded-md bg-secondary p-0 shadow-sm'
                                    key={file.id}
                                    file={file}
                                  >
                                    {file.status === 'pending' && (
                                      <div className='aspect-video animate-pulse bg-black/20' />
                                    )}
                                    <div className='flex items-center justify-between p-2 pl-4'>
                                      <div className='min-w-0'>
                                        <div className='flex flex-row gap-1 items-center'>
                                          <FileIcon file={file.file} />
                                          <p className='truncate text-sm '>
                                            {file.fileName}
                                          </p>
                                        </div>
                                        <p className='text-xs text-muted-foreground'>
                                          {(
                                            file.file.size /
                                            (1024 * 1024)
                                          ).toFixed(2)}{' '}
                                          MB
                                        </p>
                                        {file.status === 'error' && (
                                          <div
                                            className='text-xs flex flex-row items-center gap-1'
                                            style={{
                                              color: 'hsl(var(--destructive))',
                                            }}
                                          >
                                            <Tooltip>
                                              <TooltipTrigger>
                                                <IconInfoCircle size='14px' />
                                              </TooltipTrigger>
                                              <TooltipContent>
                                                {file.error}
                                              </TooltipContent>
                                            </Tooltip>
                                            upload failed
                                            <span
                                              className='cursor-pointer'
                                              style={{
                                                color: '#2563eb',
                                              }}
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                dropzone.onRetry(file.id);
                                              }}
                                            >
                                              retry
                                            </span>
                                          </div>
                                        )}
                                      </div>
                                      <DropzoneRemoveFile
                                        variant='ghost'
                                        className='shrink-0 hover:outline'
                                      >
                                        <Trash2Icon className='size-4' />
                                      </DropzoneRemoveFile>
                                    </div>
                                  </DropzoneFileListItem>
                                ))}
                              </DropzoneFileList>
                            </Dropzone>
                          </div>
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
                    name='recognition_docs_prompt'
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>recognition docs prompt</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder='Enter a prompt'
                            onChange={(e) => field.onChange(e.target.value)}
                            value={field.value}
                            style={{ height: '200px' }}
                          />
                        </FormControl>
                        <FormDescription>
                          Prompt used to retrieve or recognize relevant
                          documents for answering a query.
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
                            Number of QA pairs or samples to retrieve or
                            generate.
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
                              onChange={(e) => field.onChange(e.target.value)}
                              value={field.value}
                              style={{ height: '200px' }}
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
            </div>
          </ScrollArea>
          <div className='flex flex-col items-center justify-between w-full gap-2 px-3 mt-auto'>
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
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={60} minSize={40}>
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

const FileIcon: React.FC<{ file: File }> = ({ file }) => {
  const ext = file.name.split('.').pop();
  switch (ext) {
    case 'pdf':
      return <IconFileTypePdf />;
    case 'doc':
    case 'docx':
      return <IconFileTypeDocx />;
    case 'ppt':
    case 'pptx':
      return <IconFileTypePpt />;
    case 'txt':
      return <IconFileTypeTxt />;
    case 'csv':
      return <IconFileTypeCsv />;
    case 'md':
      return <IconMarkdown />;
    case 'html':
    case 'htm':
      return <IconFileTypeHtml />;
  }
  return <></>;
};

export default DocInformationExtraction;
