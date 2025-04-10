import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ChunkParams } from '@/services/doc';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover } from '@radix-ui/react-popover';
import { useState } from 'react';
import { PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ChevronDown } from 'lucide-react';
import ModelsCommand from '@/features/models/components/model-command';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';

const formSchema = z.object({
  chunk_method: z.enum(['picture', 'text', 'audio', 'video', 'docs']),
  chunk_size: z.number().min(0),
  chunk_overlap: z.number().min(0),
  splitter: z.enum(['sentence', 'token']),
  separator: z.string().optional(),
  model: z.string(),
  embeddings_model: z.string(),
  keyword_prompt: z.string().optional(),
  // text: z.string(),
  // docs: z.array(z.string()),
  // recognition_docs_prompt: z.string(),
  // pictures: z.array(z.string()),
  // recognition_picture_prompt: z.string().optional(),
  // audios: z.array(z.string()).optional(),
  // recognition_audio_prompt: z.string(),
});

type ChunkParamsForm = z.infer<typeof formSchema>;

type ChunkSettingDialogProps = {
  open: boolean;
  params: ChunkParams;
  onOpenChange: (open: boolean) => void;
  onChange?: (params: ChunkParams) => void;
};

export default function ChunkSettingDialog({
  open,
  onOpenChange,
  params,
  onChange,
}: ChunkSettingDialogProps) {
  const [chatModelPopoverOpen, setChatModelPopoverOpen] =
    useState<boolean>(false);
  const [embeddingsModelPopoverOpen, setEmbeddingsModelPopoverOpen] =
    useState<boolean>(false);

  const form = useForm<ChunkParamsForm>({
    resolver: zodResolver(formSchema),
    values: params,
  });

  const onSubmit = (data: ChunkParamsForm) => {
    onChange?.(data);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-3xl'>
        <DialogHeader>
          <DialogTitle>Chunk Settings</DialogTitle>
        </DialogHeader>
        <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
          <Form {...form}>
            <form
              id='chunk-setting-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='flex-1 space-y-5'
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
        <DialogFooter>
          <Button form='chunk-setting-form' type='submit' size='sm'>
            Save changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
