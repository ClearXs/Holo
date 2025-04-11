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
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Empty from '@/components/error/empty-data';
import {
  IconFileTypeCsv,
  IconFileTypeDoc,
  IconFileTypeDocx,
  IconFileTypeHtml,
  IconFileTypePdf,
  IconFileTypePpt,
  IconFileTypeTxt,
  IconInfoCircle,
  IconMarkdown,
  IconPresentation,
  IconQuestionMark,
  IconSettings,
} from '@tabler/icons-react';
import ChunkSettingDialog from './chunk-setting-dialog';
import { ChunkParams } from '@/services/doc';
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
import useModelStore from '@/store/model';
import useFileApi from '@/services/file';
import { Tooltip, TooltipContent } from '@/components/ui/tooltip';
import { TooltipTrigger } from '@radix-ui/react-tooltip';

const formSchema = z.object({
  docs: z.array(z.string()),
  recognition_docs_prompt: z.string(),
});

type DocInformationExtractionForm = z.infer<typeof formSchema>;

const DocInformationExtraction = () => {
  const [loading, setLoading] = useState(false);
  const [openChunkSetting, setOpenChunkSetting] = useState<boolean>(false);
  const prompts = useModelStore((state) => state.prompts);

  const fileApi = useFileApi();

  const [data, setData] = useState<ChunkParams>({
    chunk_method: 'docs',
    chunk_size: 1024,
    chunk_overlap: 100,
    model: 'gpt-4o',
    embeddings_model: 'text-embedding-ada-002',
    splitter: 'sentence',
    keyword_prompt: prompts.keyword_extract_prompt,
  });

  const form = useForm<DocInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      docs: [],
      recognition_docs_prompt: '',
    },
  });

  const onSubmit = (data: DocInformationExtractionForm) => {};

  const dropzone = useDropzone({
    onDropFile: async (file: File) => {
      const r = await fileApi.upload([file]);
      return {
        status: r.code === 200 ? 'success' : 'error',
        error: r.msg,
        file,
      };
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
                                  <div>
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
                                  {file.status === 'success' && (
                                    <FileIcon file={file.file} />
                                  )}
                                  <div className='flex items-center justify-between p-2 pl-4'>
                                    <div className='min-w-0'>
                                      <p className='truncate text-sm'>
                                        {file.fileName}
                                      </p>
                                      <p className='text-xs text-muted-foreground'>
                                        {(
                                          file.file.size /
                                          (1024 * 1024)
                                        ).toFixed(2)}{' '}
                                        MB
                                      </p>
                                      {file.status === 'error' && (
                                        <p className='text-xs text-red-50 flex flex-row items-center gap-1'>
                                          <Tooltip>
                                            <TooltipTrigger>
                                              <IconInfoCircle size='14px' />
                                            </TooltipTrigger>
                                            <TooltipContent>
                                              {file.error}
                                            </TooltipContent>
                                          </Tooltip>
                                          upload failed
                                          <span className='cursor-pointer text-blue-200'>
                                            retry
                                          </span>
                                        </p>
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
                    <FormItem className='space-y-1'>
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
