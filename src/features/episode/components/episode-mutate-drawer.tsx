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
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import useEpisodeApi, { Episode, EpisodeParams } from '@/services/episode';
import { useEffect, useState } from 'react';
import { ChevronDown, Loader2, Save } from 'lucide-react';
import R from '@/services/type';
import useEpisodeStore from '../store';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import useGraphSchemaApi, { GraphSchema } from '@/services/graph-schema';
import useKnowledgeStore from '@/store/knowledge';
import { parseJsonToTitle } from '@/features/graph-schema/json-schema';
import useConfigStore from '@/store/config';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import ModelsCommand from '@/features/models/components/model-command';
import { FileUploadTextarea } from '@/components/file-upload-textarea';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow?: Episode;
}

const formSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  description: z.string().optional(),
  method: z.enum(['text', 'message', 'json']),
  schema_id: z.string().optional(),
  schema_prompt: z.string().optional(),
  text: z.string().optional(),
  json: z.string().optional(),
  model: z.string(),
  embeddings_model: z.string(),
  rerank_model: z.string(),
});
type EpisodeForm = z.infer<typeof formSchema>;

export default function EpisodeMutateDrawer({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  const episodeStore = useEpisodeStore();
  const [chatModelPopoverOpen, setChatModelPopoverOpen] =
    useState<boolean>(false);
  const [embeddingsModelPopoverOpen, setEmbeddingsModelPopoverOpen] =
    useState<boolean>(false);
  const [rerankModelPopoverOpen, setRerankModelPopoverOpen] =
    useState<boolean>(false);
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const graphSchemaApi = useGraphSchemaApi();
  const episodeApi = useEpisodeApi();
  const [loading, setLoading] = useState(false);
  const [schemas, setSchemas] = useState<GraphSchema[]>([]);

  const config = useConfigStore((state) => state.config);
  const isUpdate = !!currentRow;
  const { knowledgeId } = useEpisodeStore();

  const form = useForm<EpisodeForm>({
    resolver: zodResolver(formSchema),
    values: {
      name: currentRow?.name || '',
      description: currentRow?.description || '',
      method: currentRow?.params.method || 'text',
      text: currentRow?.params.text || '',
      json: currentRow?.params.json || '',
      model: currentRow?.params.model || knowledge?.settings.model || '',
      embeddings_model:
        currentRow?.params.embeddings_model ||
        knowledge?.settings.embeddings_model ||
        '',
      rerank_model:
        currentRow?.params.rerank_model ||
        knowledge?.settings.rerank_model ||
        '',
      schema_id: currentRow?.params.schema_id,
      schema_prompt:
        currentRow?.params.schema_prompt ||
        config?.prompts.extraction_json_schema_prompt,
    },
  });

  const onSubmit = (data: EpisodeForm) => {
    setLoading(true);
    let promise: Promise<R<boolean>>;

    const params: EpisodeParams = {
      method: data.method,
      schema_id: data.schema_id,
      schema_prompt: data.schema_prompt,
      model: data.model,
      embeddings_model: data.embeddings_model,
      rerank_model: data.rerank_model || null,
      text: data.text,
      json: data.json,
    };

    if (isUpdate) {
      promise = episodeApi.update({
        id: currentRow!.id,
        knowledge_id: knowledgeId!,
        description: data.description,
        name: data.name,
        params,
      });
    } else {
      promise = episodeApi.save({
        knowledge_id: knowledgeId!,
        description: data.description,
        name: data.name,
        params,
      });
    }
    promise
      .then((res) => {
        if (res.code === 200 && res.data) {
          onOpenChange(false);
          form.reset();
          toast({
            title: isUpdate
              ? 'Episode updated successfully'
              : 'Episode created successfully',
            description: res.msg,
          });
          episodeStore.refresh();
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    graphSchemaApi.list(knowledge?.id).then((res) => {
      if (res.code === 200) {
        setSchemas(res.data);
      }
    });
  }, []);

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        form.reset();
      }}
    >
      <SheetContent
        className='flex flex-col w-[36rem]'
        style={{ maxWidth: '100% !important' }}
      >
        <SheetHeader className='text-left'>
          <SheetTitle>{isUpdate ? 'Update' : 'Create'} Episode</SheetTitle>
          <SheetDescription>
            {isUpdate
              ? 'Update the Episode by providing necessary info.'
              : 'Add a new Episode by providing necessary info.'}
            Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <ScrollArea>
          <Form {...form}>
            <form
              id='Episodes-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='flex-1 space-y-5 px-3'
            >
              <FormField
                control={form.control}
                name='name'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder='Enter a name' />
                    </FormControl>
                    <FormMessage />
                    <FormDescription>
                      This is the name of the episode. It will be used to
                      identify the episode in the list.
                    </FormDescription>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='description'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder='Enter a description'
                        className='h-32'
                      />
                    </FormControl>
                    <FormMessage />
                    <FormDescription>
                      This is the description of the episode.
                    </FormDescription>
                  </FormItem>
                )}
              />
              <Separator />
              <SheetTitle>Episode Params</SheetTitle>
              <FormField
                control={form.control}
                name='method'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Method</FormLabel>
                    <Select {...field} disabled>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select a episode method' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value='text'>text</SelectItem>
                        <SelectItem value='json'>json</SelectItem>
                        <SelectItem value='message'>message</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      {field.value === 'text' &&
                        'represents a plain text episode..'}
                      {field.value === 'json' &&
                        'Represents an episode containing a JSON string object with structured data.'}
                      {field.value === 'message' &&
                        'Represents a standard message-type episode. The content for this type should be formatted as "actor: content". For example, "user: Hello, how are you?" or "assistant: I\'m doing well, thank you for asking."'}
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {form.getValues('method') === 'message' ||
                (form.getValues('method') === 'text' && (
                  <FormField
                    control={form.control}
                    name='text'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Text</FormLabel>
                        <FormControl>
                          <FileUploadTextarea
                            {...field}
                            value={field.value!}
                            placeholder='Upload a file or enter text'
                            onChange={field.onChange}
                            className='h-32'
                          />
                        </FormControl>
                        <FormMessage />
                        <FormDescription>
                          <ul className='text-sm text-blue-800 space-y-1'>
                            <li>
                              • Click the 📎 icon in the top right to select and
                              upload files
                            </li>
                            <li>
                              • Supports direct drag & drop of files to the
                              textarea area
                            </li>
                            <li>• Supports txt, md, json, csv file formats</li>
                            <li>• File size limit is 10MB</li>
                            <li>
                              • If the textarea already has content, you'll be
                              asked whether to replace or append
                            </li>
                            <li>
                              • Visual feedback is shown when dragging files
                            </li>
                          </ul>
                        </FormDescription>
                      </FormItem>
                    )}
                  />
                ))}

              {form.getValues('method') === 'json' && (
                <FormField
                  control={form.control}
                  name='json'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>Json</FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          placeholder='Enter a json'
                          value={field.value}
                          onChange={field.onChange}
                          style={{ height: '200px' }}
                        />
                      </FormControl>
                      <FormMessage />
                      <FormDescription>Input Json to episode</FormDescription>
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name='schema_id'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Graph Schema</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder='Select a graph schema' />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {schemas.map((schema) => {
                          return (
                            <SelectItem key={schema.id} value={schema.id}>
                              {parseJsonToTitle(schema.graph_schema || {})}
                            </SelectItem>
                          );
                        })}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      choose an schema enables more precise and domain-specific
                      knowledge representation.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='schema_prompt'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Graph Schema Prompt</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder='Enter a description'
                        value={field.value}
                        onChange={field.onChange}
                        style={{ height: '200px' }}
                      />
                    </FormControl>
                    <FormMessage />
                    <FormDescription>
                      This is the prompt for the graph schema. It will be used
                      to identify the schema in the list.
                    </FormDescription>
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
                      modal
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
                      modal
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
                      modal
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
                      Converts text into vectors for similarity-based retrieval.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>
        </ScrollArea>
        <SheetFooter className='gap-2'>
          <SheetClose asChild>
            <Button variant='outline'>Close</Button>
          </SheetClose>
          <Button form='Episodes-form' type='submit' disabled={loading}>
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <Save />
            )}
            Save Changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
