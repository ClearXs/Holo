'use client';

import useDocApi, { Doc } from '@/services/doc';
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
import { ChevronDown, Loader2 } from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';

export default function Settings() {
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
  chunk_size: z.number().min(0),
  chunk_overlap: z.number().min(0),
  splitter: z.enum(['sentence', 'token']),
  separator: z.string().optional(),
  model: z.string(),
  embeddings_model: z.string(),
});

type ChunkParamsForm = z.infer<typeof formSchema>;

const ChunkSettingPanel: React.FC<ChunkSettingPanelProps> = ({ doc }) => {
  const docApi = useDocApi();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const currentDoc = useMemo(() => doc, []);
  const [chatModelPopoverOpen, setChatModelPopoverOpen] =
    useState<boolean>(false);
  const [embeddingsModelPopoverOpen, setEmbeddingsModelPopoverOpen] =
    useState<boolean>(false);

  const [submitMode, setSubmitMode] = useState<'save' | 'preview'>('save');

  const form = useForm<ChunkParamsForm>({
    resolver: zodResolver(formSchema),
    values: {
      chunk_size: 1000,
      chunk_overlap: 100,
      splitter: 'sentence',
      separator: '',
      model: '',
      embeddings_model: '',
    },
  });

  const onSubmit = (data: ChunkParamsForm) => {};

  return (
    <div className='w-full m-2 flex flex-col gap-2'>
      <div className='flex flex-col gap-2 p-2'>
        <h5 className='scroll-m-20 font-semibold tracking-tight'>
          Settings Knowledge
        </h5>
        <p className='leading-3 [&:not(:first-child)]:mt-2 text-sm'>
          Update the document chunks params Click save when you&apos;re done.
        </p>
        <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth'>
          <Form {...form}>
            <form
              id='chunk-setting-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='flex-1 space-y-5'
            >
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
                        onChange={(e) => field.onChange(Number(e.target.value))}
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
                        onChange={(e) => field.onChange(Number(e.target.value))}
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
                      (OP) Symbol used to separate chunks or sections of text.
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
                      Converts text into vectors for similarity-based retrieval.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </ScrollArea>

        <div className='flex flex-col gap-2 mt-2'>
          <Button
            size='sm'
            form='chunk-setting-form'
            type='submit'
            disabled={loading}
            onClick={() => setSubmitMode('save')}
          >
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Save & Process
          </Button>
        </div>
      </div>
    </div>
  );
};
