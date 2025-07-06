'use client';

import useDocApi, { ChunkParams, Doc } from '@/services/doc';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftIcon, ChevronDown, Loader2, Save } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import ModelsCommand from '@/features/models/components/model-command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import useDocStore from '@/store/document';
import { useRouter } from 'next/navigation';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { Separator } from '@/components/ui/separator';
import { Chunk } from '@/services/chunk';
import Empty from '@/components/error/empty-data';
import ChunkList from '@/features/chunk/components/chunk-list';
import ChunkHeader from '@/features/chunk/components/chunk-header';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function ChunkSettingPage() {
  const doc = useDocStore((state) => state.doc);
  const setDoc = useDocStore((state) => state.setDoc);

  useEffect(() => {
    return () => {
      setTimeout(() => {
        setDoc(undefined);
      }, 100);
    };
  }, []);

  return <ChunkSettingPanel doc={doc} />;
}

type ChunkSettingPanelProps = {
  doc?: Doc;
};

const formSchema = z.object({
  chunk_method: z.enum(['text', 'docs', 'picture', 'media']),
  chunk_size: z.number().min(0),
  chunk_overlap: z.number().min(0),
  splitter: z.enum(['sentence', 'token']),
  separator: z.string().optional(),
  model: z.string(),
  embeddings_model: z.string(),
  keyword_prompt: z.string().optional(),
  text: z.string().optional(),
  docs: z.array(z.string()).optional(),
  recognition_docs_prompt: z.string().optional(),
  pictures: z.array(z.string()).optional(),
  recognition_picture_prompt: z.string().optional(),
  audios: z.array(z.string()).optional(),
  recognition_audio_prompt: z.string().optional(),
});

type ChunkParamsForm = z.infer<typeof formSchema>;

const ChunkSettingPanel: React.FC<ChunkSettingPanelProps> = ({ doc }) => {
  const docApi = useDocApi();
  const [loading, setLoading] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const router = useRouter();
  const currentDoc = useMemo(() => doc, []);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [chatModelPopoverOpen, setChatModelPopoverOpen] =
    useState<boolean>(false);
  const [embeddingsModelPopoverOpen, setEmbeddingsModelPopoverOpen] =
    useState<boolean>(false);

  const form = useForm<ChunkParamsForm>({
    resolver: zodResolver(formSchema),
    values: (currentDoc && currentDoc.chunk_params) || {
      chunk_size: 1000,
      chunk_overlap: 100,
      splitter: 'sentence',
      separator: '',
      model: '',
      embeddings_model: '',
      chunk_method: 'docs',
    },
  });

  const onSubmit = (data: ChunkParamsForm) => {
    setLoading(true);
    docApi
      .updateChunkParams(currentDoc!.id, data)
      .then((res) => {
        if (res.code === 200 && res.data) {
          // do something with the form data
          form.reset();
          router.back();
          toast({
            title: 'Document updated chunks params successfully',
            description: res.msg,
          });
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  const chunk_method = form.getValues('chunk_method');

  return (
    <div className='w-full m-2 flex flex-col gap-2'>
      <ChunkHeader doc={currentDoc}>
        <div className='ml-auto'>
          <Button variant='outline' size='sm' onClick={() => router.back()}>
            <ArrowLeftIcon />
            Back
          </Button>
        </div>
      </ChunkHeader>
      <Separator />
      <ResizablePanelGroup direction='horizontal'>
        <ResizablePanel defaultSize={35}>
          <div className='flex flex-col gap-2 p-2'>
            <h5 className='scroll-m-20 font-semibold tracking-tight'>
              Update Document Chunks
            </h5>
            <p className='leading-3 [&:not(:first-child)]:mt-2 text-sm'>
              Update the document chunks params Click save when you&apos;re
              done.
            </p>
            <ScrollArea className='px-3 h-[calc(100vh-300px)]'>
              <Form {...form}>
                <form
                  id='chunk-setting-form'
                  onSubmit={form.handleSubmit(onSubmit)}
                  className='space-y-6 pb-8'
                >
                  <FormField
                    control={form.control}
                    name='chunk_method'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Chunk Method</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a chunk method' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='picture'>picture</SelectItem>
                            <SelectItem value='audio'>audio</SelectItem>
                            <SelectItem value='video'>video</SelectItem>
                            <SelectItem value='text'>text</SelectItem>
                            <SelectItem value='docs'>docs</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          {field.value === 'text' &&
                            'chunking for text using sentence or paragraph.'}
                          {field.value === 'docs' && 'Chunk docs by llm.'}
                          {field.value === 'picture' &&
                            'Chunks image by visual regions or object areas.'}
                          {field.value === 'audio' &&
                            'Chunks audio by time windows or silence.'}
                          {field.value === 'video' &&
                            'Chunks video by scenes, frames, or shots.'}
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {chunk_method === 'text' && (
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
                  )}

                  <FormField
                    control={form.control}
                    name='chunk_size'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Chunk Size</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder='Enter a chunk size'
                            type='number'
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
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
                    name='chunk_overlap'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Chunk Overlap</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder='Enter a chunk overlap'
                            type='number'
                            onChange={(e) =>
                              field.onChange(Number(e.target.value))
                            }
                            value={field.value}
                          />
                        </FormControl>
                        <FormDescription>
                          Number of overlapping tokens between adjacent chunks.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='splitter'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Splitter</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a splitter' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='sentence'>sentence</SelectItem>
                            <SelectItem value='token'>token</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormDescription>
                          Splits text by sentence or token boundaries.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='separator'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Separator</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder='Enter a separator' />
                        </FormControl>
                        <FormDescription>
                          (OP) Symbol used to separate chunks or sections of
                          text.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='model'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Model</FormLabel>
                        <Popover
                          open={chatModelPopoverOpen}
                          onOpenChange={setChatModelPopoverOpen}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant='outline'
                              role='combobox'
                              className='w-full justify-between'
                            >
                              {field.value ? field.value : 'Select model...'}
                              <ChevronDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent>
                            <ModelsCommand
                              value={field.value}
                              onSelect={(v) => {
                                setChatModelPopoverOpen(false);
                                field.onChange(v);
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormDescription>
                          Language model used for generation or embedding.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='embeddings_model'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Embeddings Model</FormLabel>
                        <Popover
                          open={embeddingsModelPopoverOpen}
                          onOpenChange={setEmbeddingsModelPopoverOpen}
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant='outline'
                              role='combobox'
                              className='w-full justify-between'
                            >
                              {field.value ? field.value : 'Select model...'}
                              <ChevronDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent>
                            <ModelsCommand
                              tags={['embeddings']}
                              value={field.value}
                              onSelect={(v) => {
                                setEmbeddingsModelPopoverOpen(false);
                                field.onChange(v);
                              }}
                            />
                          </PopoverContent>
                        </Popover>
                        <FormDescription>
                          Converts text into vectors for similarity-based
                          retrieval.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name='keyword_prompt'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Keyword Extraction Prompt</FormLabel>
                        <FormControl>
                          <Textarea
                            {...field}
                            placeholder='Enter a prompt'
                            value={field.value}
                            onChange={(e) => field.onChange(e.target.value)}
                          />
                        </FormControl>
                        <FormDescription>
                          (OP) Input template guiding the model’s response.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </form>
              </Form>
            </ScrollArea>
            <div className='flex flex-col gap-2 mt-auto'>
              <Button
                size='sm'
                form='chunk-setting-form'
                type='submit'
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                ) : (
                  <Save />
                )}
                Save & Process
              </Button>
              <Button
                size='sm'
                disabled={previewLoading}
                onClick={() => {
                  form.trigger().then((isValid) => {
                    if (isValid) {
                      const data = form.getValues();
                      setPreviewLoading(true);
                      docApi
                        .preview(data as ChunkParams)
                        .then((res) => {
                          if (res.code === 200) {
                            setChunks(res.data.chunks);
                          } else {
                            toast({ variant: 'destructive', title: res.msg });
                          }
                        })
                        .finally(() => setPreviewLoading(false));
                    }
                  });
                }}
              >
                {previewLoading && (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                )}
                Preview Chunks
              </Button>
            </div>
          </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel defaultSize={65}>
          <div className='flex flex-col justify-center p-2 gap-2'>
            <span className='text-sm font-semibold'>Preview</span>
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
      </ResizablePanelGroup>
    </div>
  );
};
