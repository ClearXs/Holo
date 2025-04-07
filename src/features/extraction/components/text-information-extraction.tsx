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
import { ChevronDown, Loader2, SaveIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import Empty from '@/components/error/empty-data';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import ModelsCommand from '@/features/models/components/model-command';
import { IconSettings } from '@tabler/icons-react';

const formSchema = z.object({
  text: z.string(),
  model: z.string(),
  prompt: z.string(),
});

type TextInformationExtractionForm = z.infer<typeof formSchema>;

const TextInformationExtraction = () => {
  const [loading, setLoading] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState<boolean>(false);

  const form = useForm<TextInformationExtractionForm>({
    resolver: zodResolver(formSchema),
    values: {
      text: '',
      model: '',
      prompt: '',
    },
  });

  const onSubmit = (data: TextInformationExtractionForm) => {};

  return (
    <ResizablePanelGroup direction='horizontal'>
      <ResizablePanel defaultSize={35}>
        <div className='flex flex-col gap-2 p-2'>
          <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
            <Form {...form}>
              <form
                id='documents-form'
                onSubmit={form.handleSubmit(onSubmit)}
                className='flex-1 space-y-5'
              >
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
                        Input template guiding the model’s response.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </form>
            </Form>
          </ScrollArea>
          <Button size='sm' variant='outline'>
            <IconSettings />
            Chunks Setting
          </Button>
          <Button
            size='sm'
            form='documents-form'
            type='submit'
            disabled={loading}
          >
            <SaveIcon />
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Save & Process
          </Button>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel defaultSize={65}>
        <div className='flex flex-col justify-center p-2 gap-2'>
          <span className='text-sm font-semibold'>Results</span>
          <Empty
            content={
              <span className='text-sm'>
                Click the 'Preview Chunk' button on the left to load the preview
              </span>
            }
          />
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
};

export default TextInformationExtraction;
