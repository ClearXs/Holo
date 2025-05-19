import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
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
import useQAApi, { QA } from '@/services/qa';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import R from '@/services/type';
import useQAStore from '../store';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow?: QA;
}

const formSchema = z.object({
  question: z.string().min(1, 'Question is required.'),
  answer: z.string().min(1, 'Answer is required.'),
});
type QAForm = z.infer<typeof formSchema>;

export default function QAMutateDrawer({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  const docApi = useQAApi();
  const [loading, setLoading] = useState(false);

  const isUpdate = !!currentRow;

  const { knowledgeId } = useQAStore();

  const form = useForm<QAForm>({
    resolver: zodResolver(formSchema),
    values: currentRow ?? {
      question: '',
      answer: '',
    },
  });

  const onSubmit = (data: QAForm) => {
    setLoading(true);

    let promise: Promise<R<boolean>>;
    if (isUpdate) {
      promise = docApi.update({
        ...currentRow!,
        answer: data.answer,
        question: data.question,
      });
    } else {
      promise = docApi.save({
        knowledge_id: knowledgeId!,
        answer: data.answer,
        question: data.question,
        source: 'human',
      });
    }
    promise
      .then((res) => {
        if (res.code === 200 && res.data) {
          // do something with the form data
          onOpenChange(false);
          form.reset();
          toast({
            title: isUpdate
              ? 'QA updated successfully'
              : 'QA created successfully',
            description: res.msg,
          });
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
          <SheetTitle>{isUpdate ? 'Update' : 'Create'} QAument</SheetTitle>
          <SheetDescription>
            {isUpdate
              ? 'Update the QA by providing necessary info.'
              : 'Add a new QA by providing necessary info.'}
            Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form
            id='QAs-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='flex-1 space-y-5'
          >
            <FormField
              control={form.control}
              name='question'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Question</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder='Enter a question' />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='answer'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Answer</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder='Enter an answer' />
                  </FormControl>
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
          <Button form='QAs-form' type='submit' disabled={loading}>
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Save changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
