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
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Loader2, Paperclip, Save } from 'lucide-react';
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
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import ModelsCommand from '@/features/models/components/model-command';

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

  const isUpdate = !!currentRow;
  const { knowledgeId } = useEpisodeStore();

  const form = useForm<EpisodeForm>({
    resolver: zodResolver(formSchema),
    values: {
      name: currentRow?.name || '',
      description: currentRow?.description || '',
      method: currentRow?.params.method || episodeStore.creationMethod,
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
    },
  });

  const [isUploadingFile, setIsUploadingFile] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUploadClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const file = files[0];
    const maxSize = 50 * 1024 * 1024;
    // File size check
    if (file.size > maxSize) {
      toast({
        title: 'File is too large, please select a file smaller than 50MB',
        variant: 'destructive',
      });
      return;
    }

    // Supported file types
    const supportedTypes = [
      'text/plain',
      'text/markdown',
      'application/json',
      'text/csv',
      '.txt',
      '.md',
      '.json',
      '.csv',
      '.doc',
      '.docx',
      '.ppt',
      '.pptx',
      '.pdf',
      '.markdown',
      '.png',
      '.jpeg',
      '.jpg',
    ];

    const isSupported = supportedTypes.some(
      (type) =>
        file.type === type ||
        file.name.toLowerCase().endsWith(type.startsWith('.') ? type : '')
    );

    if (!isSupported) {
      toast({
        title: 'Unsupported file type',
        variant: 'destructive',
        description: 'Please select a txt, md, json or csv file.',
      });
      return;
    }

    setIsUploadingFile(true);

    const data = form.getValues();

    const params: EpisodeParams = {
      method: data.method,
      schema_id: data.schema_id,
      model: data.model,
      embeddings_model: data.embeddings_model,
      rerank_model: data.rerank_model || null,
      text: data.text,
      json: data.json,
    };
    const res = await episodeApi.extractFileContent([file], params);

    if (res.code === 200 && res.data) {
      form.setValue('name', res.data.name);
      form.setValue('description', res.data.summary);
      if (data.method === 'text' || data.method === 'message') {
        form.setValue('text', res.data.content, { shouldDirty: true });
      } else if (data.method === 'json') {
        form.setValue('json', res.data.content, { shouldDirty: true });
      }
    } else {
      toast({
        title: 'File parsing failed',
        description: res.msg,
        variant: 'destructive',
      });
    }

    setIsUploadingFile(false);
  };

  const onSubmit = (data: EpisodeForm) => {
    setLoading(true);
    let promise: Promise<R<boolean>>;

    const params: EpisodeParams = {
      method: data.method,
      schema_id: data.schema_id,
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
          <SheetDescription className='flex flex-col space-y-2'>
            <p>
              {isUpdate
                ? 'Update the Episode by providing necessary info.'
                : 'Add a new Episode by providing necessary info.'}
              Click save when you&apos;re done.
            </p>

            <Separator />
            <p className='flex flex-row'>
              <ul className='list-disc [&>li]:mt-2 px-4'>
                <li>
                  Click the 📎 icon in the top right to select and upload files
                  to extraction file name summary and content fill form name,
                  description and content
                </li>
                <li>
                  Supports pdf, doc, docx, ppt, pptx, jpeg, png, jpg, md,
                  markdown file formats
                </li>
                <li>File size limit is 50MB</li>
              </ul>
              <input
                ref={fileInputRef}
                type='file'
                accept='.txt,.md,.json,.csv,text/plain,text/markdown,application/json,text/csv,.pdf,.doc,.docx,.ppt,.pptx,image/png,image/jpeg'
                onChange={async (e) => await handleFileSelect(e.target.files)}
                className='hidden'
              />
              <Button
                variant='ghost'
                size='sm'
                type='button'
                onClick={handleUploadClick}
                disabled={isUploadingFile}
                className='h-8 w-8 px-2 hover:bg-gray-100'
                title='Upload file'
              >
                {isUploadingFile ? (
                  <div className='h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600' />
                ) : (
                  <Paperclip className='h-4 w-4' />
                )}
              </Button>
            </p>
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
                disabled={isUploadingFile}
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
                disabled={isUploadingFile}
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
                    disabled={isUploadingFile}
                    control={form.control}
                    name='text'
                    render={({ field }) => (
                      <FormItem className='space-y-1'>
                        <FormLabel>Text</FormLabel>
                        <FormControl>
                          <Textarea {...field} className='h-32' />
                        </FormControl>
                        <FormMessage />
                        <FormDescription></FormDescription>
                      </FormItem>
                    )}
                  />
                ))}

              {form.getValues('method') === 'json' && (
                <FormField
                  disabled={isUploadingFile}
                  control={form.control}
                  name='json'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>Json</FormLabel>
                      <FormControl>
                        <Textarea {...field} className='h-32' />
                      </FormControl>
                      <FormMessage />
                      <FormDescription></FormDescription>
                    </FormItem>
                  )}
                />
              )}

              {form.getValues('method') === 'json' && (
                <FormField
                  disabled={isUploadingFile}
                  control={form.control}
                  name='schema_id'
                  render={({ field }) => (
                    <FormItem className='space-y-1'>
                      <FormLabel>Graph Schema</FormLabel>
                      <FormControl>
                        <Select
                          {...field}
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder='Select a graph schema' />
                          </SelectTrigger>
                          <SelectContent>
                            {schemas.map((schema) => (
                              <SelectItem key={schema.id} value={schema.id}>
                                {parseJsonToTitle(schema.graph_schema || {})}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormDescription>
                        choose an schema enables more precise and
                        domain-specific knowledge representation.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              <FormField
                disabled={isUploadingFile}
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
                disabled={isUploadingFile}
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
                disabled={isUploadingFile}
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
