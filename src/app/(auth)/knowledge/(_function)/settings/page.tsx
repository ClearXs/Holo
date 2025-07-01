'use client';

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
import { useState } from 'react';
import { ChevronDown, Loader2, Save } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import ModelsCommand from '@/features/models/components/model-command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import useKnowledgeStore from '@/store/knowledge';
import useKnowledgeApi, { Knowledge } from '@/services/knowledge';

export default function Settings() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  return <ChunkSettingPanel knowledge={knowledge} />;
}

type KnowledgeSettingsPanelProps = {
  knowledge?: Knowledge;
};

const formSchema = z.object({
  chunk_size: z.number().min(0),
  chunk_overlap: z.number().min(0),
  splitter: z.enum(['sentence', 'token']),
  separator: z.string().optional(),
  model: z.string(),
  embeddings_model: z.string(),
  rerank_model: z.string().optional(),
});

type KnowledgeSettingsForm = z.infer<typeof formSchema>;

const ChunkSettingPanel: React.FC<KnowledgeSettingsPanelProps> = ({
  knowledge,
}) => {
  const knowledgeApi = useKnowledgeApi();
  const knowledgeStore = useKnowledgeStore();

  const [loading, setLoading] = useState(false);
  const [chatModelPopoverOpen, setChatModelPopoverOpen] =
    useState<boolean>(false);
  const [embeddingsModelPopoverOpen, setEmbeddingsModelPopoverOpen] =
    useState<boolean>(false);
  const [rerankModelPopoverOpen, setRerankModelPopoverOpen] =
    useState<boolean>(false);

  const form = useForm<KnowledgeSettingsForm>({
    resolver: zodResolver(formSchema),
    values: {
      chunk_size: knowledge?.settings.chunk_size || 1000,
      chunk_overlap: knowledge?.settings.chunk_overlap || 100,
      splitter: knowledge?.settings.splitter || 'sentence',
      separator: knowledge?.settings.separator || '\n',
      model: knowledge?.settings.model || '',
      embeddings_model: knowledge?.settings.embeddings_model || '',
      rerank_model: knowledge?.settings.rerank_model || '',
    },
  });

  const onSubmit = (data: KnowledgeSettingsForm) => {
    setLoading(true);
    knowledgeApi
      .updateSettings(knowledge!.id, {
        ...data,
      })
      .then((res) => {
        if (res.code === 200 && res.data) {
          toast({
            title: 'Settings updated.',
            description: 'Knowledge settings updated successfully.',
          });
          knowledgeStore.setKnowledge({ ...knowledge!, settings: { ...data } });
        } else {
          toast({
            title: 'Error updating settings',
            description: res.msg,
            variant: 'destructive',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className='w-full h-full flex flex-col'>
      <div className='flex-shrink-0 p-4 border-b'>
        <h5 className='scroll-m-20 font-semibold tracking-tight'>
          Settings Knowledge
        </h5>
        <p className='leading-3 [&:not(:first-child)]:mt-2 text-sm flex flex-row items-center'>
          Update the document chunks params Click save when you&apos;re done.
          <Button
            size='sm'
            form='knowledge-setting-form'
            type='submit'
            disabled={loading}
            className='ml-auto'
          >
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <Save />
            )}
            Save & Process
          </Button>
        </p>
      </div>
      <div className='flex-1 overflow-hidden'>
        <ScrollArea className='h-full p-4'>
          <Form {...form}>
            <form
              id='knowledge-setting-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-6 pb-8'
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
              <FormField
                control={form.control}
                name='rerank_model'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Rerank Model</FormLabel>
                    <Popover
                      open={rerankModelPopoverOpen}
                      onOpenChange={setRerankModelPopoverOpen}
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
                          tags={['rerank']}
                          value={field.value}
                          onSelect={(v) => {
                            setRerankModelPopoverOpen(false);
                            field.onChange(v);
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    <FormDescription>
                      Reranks the documents based on relevance.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </ScrollArea>
      </div>
    </div>
  );
};
