import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import useLLMApi from '@/services/llm';
import { useLLM } from '@/context/llm-context';

const formSchema = z.object({
  file: z
    .instanceof(FileList)
    .refine((files) => files.length > 0, {
      message: 'Please upload a file',
    })
    .refine(
      (files) => ['application/json'].includes(files?.[0]?.type),
      'Please upload json format.'
    ),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ModelsJsonDialog({ open, onOpenChange }: Props) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { file: undefined },
  });

  const llmApi = useLLMApi();
  const fileRef = form.register('file');
  const llm = useLLM();

  const onSubmit = async () => {
    const file = form.getValues('file');

    if (file && file[0]) {
      const res = await llmApi.importModelsJson([file[0]]);
      if (res.code === 200) {
        await llm.refresh();
        toast({
          title: 'You have imported the following file:',
          description: (
            <pre className='mt-2 w-[340px] rounded-md  p-4'>
              import vendors: {res.data.imported_vendors}, models:{' '}
              {res.data.imported_models}
            </pre>
          ),
        });
        onOpenChange(false);
      } else {
        toast({
          variant: 'destructive',
          title: 'Failed to import models',
          description: res.msg || 'Please try again later.',
        });
      }
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val);
        form.reset();
      }}
    >
      <DialogContent className='gap-2 sm:max-w-sm'>
        <DialogHeader className='text-left'>
          <DialogTitle>Import Models Json File</DialogTitle>
          <DialogDescription>
            Import models quickly from a JSON file.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form id='task-import-form' onSubmit={form.handleSubmit(onSubmit)}>
            <FormField
              control={form.control}
              name='file'
              render={() => (
                <FormItem className='mb-2 space-y-1'>
                  <FormLabel>File</FormLabel>
                  <FormControl>
                    <Input
                      type='file'
                      {...fileRef}
                      className='h-8'
                      accept='.json'
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter className='gap-2 sm:gap-0'>
          <DialogClose asChild>
            <Button variant='outline'>Close</Button>
          </DialogClose>
          <Button type='submit' form='task-import-form'>
            Import
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
