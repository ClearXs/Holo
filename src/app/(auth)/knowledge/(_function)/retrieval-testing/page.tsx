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
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Empty from '@/components/error/empty-data';
import { IconTarget, IconTimeline } from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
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
import useRetrievalSettingsApi from '@/services/retrieval_settings';
import useChunkApi, { SimilarityChunk } from '@/services/chunk';
import SimilarityChunkList from './similarity-chunk-list';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import RetrievalTestingListDialog from './retrieval-testing-list-dialogs';

const formSchema = z.object({
  sub_ques_nums: z.number().min(1),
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
  const retrievalSettingsApi = useRetrievalSettingsApi();

  const chunkApi = useChunkApi();
  const [chunks, setChunks] = useState<SimilarityChunk[]>([]);

  const [
    isOpenRetrievalTestingListDialog,
    setIsOpenRetrievalTestingListDialog,
  ] = useState<boolean>(false);

  const form = useForm<TextInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      sub_ques_nums: 1,
      query_str: '',
      similarity_top_k: 3,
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
          setChunks(res.data);
          loadRetrievalTestingList();
          toast({
            title: 'Success',
            description: 'Query executed successfully.',
          });
        } else {
          toast({
            variant: 'destructive',
            title: 'Failed',
            description: res.msg,
          });
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      <ResizablePanelGroup direction='horizontal'>
        <ResizablePanel defaultSize={35}>
          <div className='flex flex-col h-full w-full gap-2 p-2'>
            <div className='flex flex-col gap-1 h-full w-full'>
              <div className='flex flex-row items-center justify-between'>
                <span className='text-sm font-semibold'>
                  Retrieval Testing settings
                </span>
                <Tooltip>
                  <TooltipTrigger>
                    <Button
                      variant='ghost'
                      size='sm'
                      onClick={() => setIsOpenRetrievalTestingListDialog(true)}
                    >
                      <IconTimeline />
                      <span className='sr-only'>Toggle</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>Retrieval Testing History</TooltipContent>
                </Tooltip>
              </div>

              <Separator />
              <ScrollArea className='h-[calc(100vh-300px)]'>
                <Form {...form}>
                  <form
                    id='testing-form'
                    onSubmit={form.handleSubmit(onSubmit)}
                    className='space-y-6 pb-8'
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
                              min={1}
                              max={10}
                              onValueChange={(value) => {
                                field.onChange(Number(value[0]));
                              }}
                              value={[Number(field.value)]}
                            />
                          </FormControl>
                          <FormDescription>
                            Returns the top k most similar documents based on
                            similarity scores (e.g., cosine similarity).
                            <p>
                              Use Case: Controls how many top results to
                              retrieve based on relevance.
                            </p>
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
                            {field.value === 'default' &&
                              'Uses the system’s default retrieval strategy.'}
                            {field.value === 'sparse' &&
                              'Lexical retrieval using sparse vectors (e.g., BM25).'}
                            {field.value === 'hybrid' &&
                              'Combines both sparse and dense retrieval for better performance.'}
                            {field.value === 'text_search' &&
                              'Plain keyword-based text matching, often using simple rules or regex.'}
                            {field.value === 'semantic_hybrid' &&
                              'Enhanced hybrid retrieval that integrates semantic similarity (dense vectors) with lexical signals.'}
                            {field.value === 'svm' &&
                              'A classification model, used to determine document relevance.'}
                            {field.value === 'logistic_regression' &&
                              'Outputs probabilities for binary classification; useful in relevance prediction.'}
                            {field.value === 'linear_regression' &&
                              'Predicts continuous scores; can be used to estimate document ranking scores.'}
                            {field.value === 'mmr' &&
                              'A ranking algorithm that promotes both relevance and result diversity.'}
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
                                min={0}
                                step={0.1}
                                max={1}
                                onValueChange={(value) =>
                                  field.onChange(Number(value[0]))
                                }
                                value={[Number(field.value)]}
                              />
                            </FormControl>
                            <FormDescription>
                              Number of top results to retrieve from sparse
                              retrieval methods (e.g., BM25, TF-IDF).
                              <p>
                                Use Case: Balances between relevance and
                                diversity in the final result set.
                              </p>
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
                                onValueChange={(value) =>
                                  field.onChange(Number(value[0]))
                                }
                                value={[Number(field.value)]}
                              />
                            </FormControl>
                            <FormDescription>
                              Number of top results returned from hybrid
                              retrieval.
                              <p>
                                Use Case: Used when combining sparse and dense
                                retrieval results and selecting the top k.
                              </p>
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
                                onValueChange={(value) =>
                                  field.onChange(Number(value[0]))
                                }
                                value={[Number(field.value)]}
                              />
                            </FormControl>
                            <FormDescription>
                              The threshold for Maximum Marginal Relevance
                              (MMR).
                              <p>
                                Use Case: Balances between relevance and
                                diversity in the final result set.
                              </p>
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}
                  </form>
                </Form>
              </ScrollArea>
            </div>

            <Button
              size='sm'
              variant='outline'
              form='testing-form'
              disabled={loading}
              className='mt-a'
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
            {chunks.length == 0 ? (
              <Empty
                content={
                  <span className='text-sm'>
                    Click the 'Testing Chunk' button on the left to load the
                    preview
                  </span>
                }
              />
            ) : (
              <SimilarityChunkList chunks={chunks} />
            )}
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>

      <RetrievalTestingListDialog
        knowledge={knowledge!}
        open={isOpenRetrievalTestingListDialog}
        openChange={setIsOpenRetrievalTestingListDialog}
        onConfirmSetting={(testing) => {
          form.setValue('hybrid_top_k', testing.query.hybrid_top_k);
          form.setValue('sparse_top_k', testing.query.sparse_top_k);
          form.setValue('similarity_top_k', testing.query.similarity_top_k);
          form.setValue('query_str', testing.query.query_str);
          form.setValue('mode', testing.query.mode);
          form.setValue('mmr_threshold', testing.query.mmr_threshold);
          form.setValue('sub_ques_nums', testing.query.sub_ques_nums);
        }}
      ></RetrievalTestingListDialog>
    </>
  );
};

export default RetrievalTesting;
