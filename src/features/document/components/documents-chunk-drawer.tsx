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
import useDocApi, { Doc } from '@/services/doc';
import { useState } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import { useDocuments } from '../context/documents-context';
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

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow: Doc;
}

const formSchema = z.object({
  chunk_size: z.number().min(0),
  chunk_overlap: z.number().min(0),
  splitter: z.enum(['sentence', 'token']),
  separator: z.string().optional(),
  model: z.string(),
  prompt: z.string().optional(),
  chunk_method: z.enum(['picture', 'general', 'audio', 'video']),
});
type ChunkParamsForm = z.infer<typeof formSchema>;

export default function DocumentsChunkParamsDrawer({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  const docApi = useDocApi();
  const [loading, setLoading] = useState(false);
  const documents = useDocuments();
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false);

  const form = useForm<ChunkParamsForm>({
    resolver: zodResolver(formSchema),
    values: (currentRow &&
      currentRow.chunk_params &&
      JSON.parse(currentRow.chunk_params)) ?? {
      chunk_size: 1000,
      chunk_overlap: 100,
      splitter: 'sentence',
      separator: '',
      model: '',
      prompt: '',
      chunk_method: 'general',
    },
  });

  const onSubmit = (data: ChunkParamsForm) => {
    setLoading(true);
    docApi
      .updateChunkParams(currentRow.id, data)
      .then((res) => {
        if (res.code === 200 && res.data) {
          // do something with the form data
          onOpenChange(false);
          form.reset();
          toast({
            title: 'Document updated chunks params successfully',
            description: res.msg,
          });
          documents.refresh();
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        form.reset();
      }}
    >
      <SheetContent className='flex flex-col'>
        <SheetHeader className='text-left'>
          <SheetTitle>Update Document Chunks</SheetTitle>
          <SheetDescription>
            Update the document chunks params Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form
            id='documents-form'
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
                  <FormLabel>Chunk Size</FormLabel>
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
                  <FormLabel>splitter</FormLabel>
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
                  <FormLabel>separator</FormLabel>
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
              name='chunk_method'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Chunk Method</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder='Select a chunk method' />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value='picture'>picture</SelectItem>
                      <SelectItem value='general'>general</SelectItem>
                      <SelectItem value='audio'>audio</SelectItem>
                      <SelectItem value='video'>video</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    {field.value === 'general' &&
                      'General chunking for text using sentence or paragraph.'}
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
              name='model'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>model</FormLabel>
                  <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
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
                          setPopoverOpen(false);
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
              name='prompt'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>prompt</FormLabel>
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
        <SheetFooter className='gap-2'>
          <SheetClose asChild>
            <Button variant='outline'>Close</Button>
          </SheetClose>
          <Button form='documents-form' type='submit' disabled={loading}>
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Save changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
