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
import ChunkSettingDialog from './chunk-setting-dialog';
import useDocApi, { ChunkParams } from '@/services/doc';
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

const formSchema = z.object({
  docs: z.array(z.string()).min(1, 'at least one file'),
  recognition_docs_prompt: z.string(),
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
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const config = useConfigStore((state) => state.config);
  const [loading, setLoading] = useState(false);
  const [openChunkSetting, setOpenChunkSetting] = useState<boolean>(false);
  const [chunks, setChunks] = useState<Chunk[]>([]);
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
  });

  const form = useForm<DocInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      docs: [],
      recognition_docs_prompt: data.recognition_docs_prompt || '',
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
            setChunks(res.data);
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
      const result = {
        status,
        error: r.msg,
        result: status === 'success' && r.data[0],
        file,
      };

      if (status === 'success') {
        const docs = form.getValues('docs');
        docs.push(result.result!);
        form.setValue('docs', docs);
      }
      return result;
    },
    onRemoveFile(id) {
      const fileStatuses = dropzone.fileStatuses;
      const findStatus = fileStatuses.find((file) => file.id !== id);
      if (findStatus && findStatus.status === 'success') {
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
      maxFiles: 10,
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
      <ResizablePanel defaultSize={35}>
        <div className='flex flex-col gap-2 p-2'>
          <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
            <Form {...form}>
              <form
                id='doc-form'
                onSubmit={form.handleSubmit(onSubmit)}
                className='flex-1 space-y-5'
              >
                <FormField
                  control={form.control}
                  name='docs'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>docs</FormLabel>
                      <FormControl>
                        <div className='not-prose flex flex-col gap-4'>
                          <Dropzone {...dropzone}>
                            <div>
                              <div className='flex justify-between'>
                                <DropzoneDescription>
                                  Please select up to 10 files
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
          <Button size='sm' form='doc-form' type='submit' disabled={loading}>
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
function setChunks(data: any) {
  throw new Error('Function not implemented.');
}
