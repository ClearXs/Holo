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
import { IconTarget } from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
import ChunkList from '@/features/chunk/components/chunk-list';
import useChunkApi, { SimilarityChunk } from '@/services/chunk';
import { Slider } from '@/components/ui/slider';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import useKnowledgeStore from '@/store/knowledge';

const formSchema = z.object({
  query_str: z.string().min(1, 'Query must be at least 1 character.'),
  similarity_top_k: z.number().min(1),
  mode: z.enum([
    'default',
    'sparse',
    'hybrid',
    'text_search',
    'semantic_hybrid',
    'svm',
    'logistic_regression',
    'linear_regression',
    'mmr',
  ]),
  mmr_threshold: z.number().optional(),
  sparse_top_k: z.number().optional(),
  hybrid_top_k: z.number().optional(),
});

type TextInformationExtractionForm = z.infer<typeof formSchema>;

const RetrievalTesting = () => {
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const [loading, setLoading] = useState(false);
  const [similarityChunks, setSimilarityChunks] = useState<SimilarityChunk[]>(
    []
  );
  const chunkApi = useChunkApi();

  const form = useForm<TextInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      query_str: '',
      similarity_top_k: 1,
      mode: 'default',
      sparse_top_k: 1,
      mmr_threshold: 1,
      hybrid_top_k: 1,
    },
  });

  const onSubmit = (data: TextInformationExtractionForm) => {
    setLoading(true);
    chunkApi
      .query(knowledge!.id, { ...data })
      .then((res) => {
        if (res.code === 200) {
          toast({ title: 'Data retrieved successfully' });
          setSimilarityChunks(res.data);
        } else {
          toast({
            variant: 'destructive',
            title: 'Error: Unable to retrieve data',
            description: res.msg,
          });
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <ResizablePanelGroup direction='horizontal'>
      <ResizablePanel defaultSize={35}>
        <div className='flex flex-col gap-2 p-2'>
          <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
            <Form {...form}>
              <form
                id='testing-form'
                onSubmit={form.handleSubmit(onSubmit)}
                className='flex-1 space-y-5'
              >
                <FormField
                  control={form.control}
                  name='similarity_top_k'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>Similarity Top K</FormLabel>
                      <FormControl>
                        <Slider
                          {...field}
                          step={1}
                          onValueChange={(value) => field.onChange(value)}
                          value={[field.value]}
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
                  name='mode'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>Mode</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder='Select a verified email to display' />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value='default'>default</SelectItem>
                            <SelectItem value='sparse'>sparse</SelectItem>
                            <SelectItem value='hybrid'>hybrid</SelectItem>
                            <SelectItem value='text_search'>
                              text_search
                            </SelectItem>
                            <SelectItem value='semantic_hybrid'>
                              semantic_hybrid
                            </SelectItem>
                            <SelectItem value='svm'>svm</SelectItem>
                            <SelectItem value='logistic_regression'>
                              logistic_regression
                            </SelectItem>
                            <SelectItem value='linear_regression'>
                              linear_regression
                            </SelectItem>
                            <SelectItem value='mmr'>mmr</SelectItem>
                          </SelectContent>
                        </Select>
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
                  name='query_str'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>Query</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder='Enter your query'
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
                {form.getValues('mode') === 'sparse' && (
                  <FormField
                    control={form.control}
                    name='sparse_top_k'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Sparse Top K</FormLabel>
                        <FormControl>
                          <Slider
                            {...field}
                            step={1}
                            onValueChange={(value) => field.onChange(value)}
                            value={[field.value!]}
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
                {form.getValues('mode') === 'hybrid' && (
                  <FormField
                    control={form.control}
                    name='hybrid_top_k'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Hybrid Top K</FormLabel>
                        <FormControl>
                          <Slider
                            {...field}
                            step={1}
                            onValueChange={(value) => field.onChange(value)}
                            value={[field.value!]}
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
                {form.getValues('mode') === 'mmr' && (
                  <FormField
                    control={form.control}
                    name='mmr_threshold'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>mmr threshold</FormLabel>
                        <FormControl>
                          <Slider
                            {...field}
                            step={1}
                            onValueChange={(value) => field.onChange(value)}
                            value={[field.value!]}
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
              </form>
            </Form>
          </ScrollArea>
          <Button
            size='sm'
            variant='outline'
            form='testing-form'
            disabled={loading}
          >
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            <IconTarget />
            Testing
          </Button>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={65}>
        <div className='flex flex-col justify-center p-2 gap-2'>
          <span className='text-sm font-semibold'>Retrieval Results</span>
          <Separator />
          {similarityChunks.length == 0 ? (
            <Empty
              content={
                <span className='text-sm'>
                  Click the 'Preview Chunk' button on the left to load the
                  preview
                </span>
              }
            />
          ) : (
            <ChunkList chunks={similarityChunks} />
          )}
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};

export default RetrievalTesting;
