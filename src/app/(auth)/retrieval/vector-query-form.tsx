import { MultiSelect } from '@/components/multi-select';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { Knowledge } from '@/services/knowledge';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import useVectorQueryStore from './vector-query-store';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  knowledge_ids: z.array(z.string()).min(1),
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

type VectorQueryForm = z.infer<typeof formSchema>;

type VectorQueryFormProps = {
  knowledgeList: Knowledge[];
};

const VectorQueryForm: React.FC<VectorQueryFormProps> = ({ knowledgeList }) => {
  const query = useVectorQueryStore((state) => state.vectorQuery);
  const setQuery = useVectorQueryStore((state) => state.setVectorQuery);

  const form = useForm<VectorQueryForm>({
    resolver: zodResolver(formSchema),
    values: query,
  });

  return (
    <div className='flex flex-col gap-1'>
      <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
        Settings Vector Query
      </h4>
      <Separator />
      <Form {...form}>
        <form id='testing-form' className='flex-1 space-y-5'>
          <FormField
            control={form.control}
            name='mode'
            render={({}) => (
              <FormItem className='space-y-1'>
                <FormLabel>Knowledge</FormLabel>
                <FormControl>
                  <MultiSelect
                    options={knowledgeList.map((knowledge) => {
                      return {
                        value: knowledge.id,
                        label: knowledge.name,
                      };
                    })}
                    onValueChange={(values) => {
                      setQuery({
                        ...query,
                        knowledge_ids: values,
                      });
                    }}
                    value={query.knowledge_ids}
                    defaultValue={query.knowledge_ids}
                    placeholder='Select Knowledge'
                    animation={2}
                  />
                </FormControl>
                <FormDescription>
                  Provides relevant external knowledge to improve accuracy and
                  context in generated responses.
                </FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='sub_ques_nums'
            render={({ field }) => (
              <FormItem className='space-y-1'>
                <FormLabel className='flex flex-row items-center'>
                  <Label className='text-sm'>Sub Questions</Label>
                  <span className='ml-auto text-sm font-medium'>
                    {query.sub_ques_nums}
                  </span>
                </FormLabel>
                <FormControl>
                  <Slider
                    {...field}
                    step={1}
                    min={1}
                    max={10}
                    onValueChange={(value) => {
                      setQuery({
                        ...query,
                        sub_ques_nums: value[0],
                      });
                    }}
                    value={[query.sub_ques_nums]}
                  />
                </FormControl>
                <FormDescription>
                  Number of sub-questions generated from the original query.
                  <p>
                    Use Case: Helps in breaking down a complex query into
                    smaller ones to improve retrieval accuracy and diversity.
                  </p>
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='similarity_top_k'
            render={({ field }) => (
              <FormItem className='space-y-1'>
                <FormLabel className='flex flex-row items-center'>
                  <Label className='text-sm'>Similarity Top K</Label>
                  <span className='ml-auto text-sm font-medium'>
                    {query.similarity_top_k}
                  </span>
                </FormLabel>
                <FormControl>
                  <Slider
                    {...field}
                    step={1}
                    min={1}
                    max={10}
                    onValueChange={(value) => {
                      setQuery({
                        ...query,
                        similarity_top_k: value[0],
                      });
                    }}
                    value={[query.similarity_top_k]}
                  />
                </FormControl>
                <FormDescription>
                  Returns the top k most similar documents based on similarity
                  scores (e.g., cosine similarity).
                  <p>
                    Use Case: Controls how many top results to retrieve based on
                    relevance.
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
                    onValueChange={(value) => {
                      setQuery({
                        ...query,
                        mode: value,
                      });
                    }}
                    value={query.mode}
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
                      <SelectItem value='text_search'>text_search</SelectItem>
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
          {form.getValues('mode') === 'sparse' && (
            <FormField
              control={form.control}
              name='sparse_top_k'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel className='flex flex-row items-center'>
                    <Label className='text-sm'>Sparse Top K</Label>
                    <span className='ml-auto text-sm font-medium'>
                      {query.sparse_top_k}
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Slider
                      {...field}
                      min={1}
                      step={1}
                      onValueChange={(value) => {
                        setQuery({
                          ...query,
                          sparse_top_k: value[0],
                        });
                      }}
                      value={[query.sparse_top_k!]}
                    />
                  </FormControl>
                  <FormDescription>
                    Number of top results to retrieve from sparse retrieval
                    methods (e.g., BM25, TF-IDF).
                    <p>
                      Use Case: Balances between relevance and diversity in the
                      final result set.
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
                  <FormLabel className='flex flex-row items-center'>
                    <Label className='text-sm'>Hybrid Top K</Label>
                    <span className='ml-auto text-sm font-medium'>
                      {query.hybrid_top_k}
                    </span>
                  </FormLabel>
                  <FormControl>
                    <Slider
                      {...field}
                      step={1}
                      onValueChange={(value) => {
                        setQuery({
                          ...query,
                          hybrid_top_k: value[0],
                        });
                      }}
                      value={[query.hybrid_top_k!]}
                    />
                  </FormControl>
                  <FormDescription>
                    Number of top results returned from hybrid retrieval.
                    <p>
                      Use Case: Used when combining sparse and dense retrieval
                      results and selecting the top k.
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
                      min={0}
                      step={0.1}
                      max={1}
                      onValueChange={(value) => {
                        setQuery({
                          ...query,
                          mmr_threshold: value[0],
                        });
                      }}
                      value={[query.mmr_threshold!]}
                    />
                  </FormControl>
                  <FormDescription>
                    The threshold for Maximum Marginal Relevance (MMR).
                    <p>
                      Use Case: Balances between relevance and diversity in the
                      final result set.
                    </p>
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          )}
        </form>
      </Form>
    </div>
  );
};

export default VectorQueryForm;
