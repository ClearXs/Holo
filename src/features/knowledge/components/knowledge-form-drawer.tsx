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
import useKnowledgeApi, { Knowledge } from '@/services/knowledge';
import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import R from '@/services/type';
import { Textarea } from '@/components/ui/textarea';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFinish?: () => void;
  currentRow?: Knowledge;
}

const formSchema = z.object({
  category: z.string(),
  name: z.string().min(1, 'Name is required.'),
  key: z.string().min(1),
  description: z.string().optional(),
});
type KnowledgeForm = z.infer<typeof formSchema>;

export function KnowledgeFormDrawer({
  open,
  onOpenChange,
  currentRow,
  onFinish,
}: Props) {
  const isUpdate = (!!currentRow && !!currentRow.id) || false;

  const form = useForm<KnowledgeForm>({
    resolver: zodResolver(formSchema),
    values: currentRow ?? {},
  });

  const [loading, setLoading] = useState(false);
  const knowledgeApi = useKnowledgeApi();

  const onSubmit = (data: KnowledgeForm) => {
    // do something with the form data
    setLoading(true);
    let promise: Promise<R<Knowledge>>;
    if (isUpdate) {
      promise = knowledgeApi.update({ ...data, id: currentRow!.id });
    } else {
      promise = knowledgeApi.save({ ...data });
    }

    promise
      .then((res) => {
        if (res.code === 200) {
          toast({
            title: 'Success',
            description: 'Knowledge updated successfully.',
          });

          onOpenChange(false);
          onFinish?.();
          form.reset();
        } else {
          toast({
            variant: 'destructive',
            title: 'Failed',
            description: res.msg,
          });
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
      <SheetContent className='flex flex-col w-1/5'>
        <SheetHeader className='text-left'>
          <SheetTitle>{isUpdate ? 'Update' : 'Create'} Knowledge</SheetTitle>
          <SheetDescription>
            {isUpdate
              ? 'Update the knowledge by providing necessary info.'
              : 'Add a new knowledge by providing necessary info.'}
            Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form
            id='knowledge-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-6 pb-8'
          >
            <FormField
              control={form.control}
              name='category'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input {...field} disabled />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    Base on {currentRow?.category} category
                  </FormDescription>
                </FormItem>
              )}
            />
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
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='key'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Key</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder='Enter a key' />
                  </FormControl>
                  <FormMessage />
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
                    <Textarea {...field} placeholder='Enter a description' />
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
          <Button form='knowledge-form' type='submit' disabled={loading}>
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <Save />
            )}
            Save changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
