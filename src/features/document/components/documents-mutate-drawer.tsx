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
import useDocApi, { Doc } from '@/services/doc';
import useKnowledgeStore from '@/store/knowledge';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import R from '@/services/type';
import { useDocuments } from '../context/documents-context';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow?: Doc;
}

const formSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
});
type DocumentsForm = z.infer<typeof formSchema>;

export default function DocumentsMutateDrawer({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  const docApi = useDocApi();
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const [loading, setLoading] = useState(false);
  const documents = useDocuments();

  const isUpdate = !!currentRow;

  const form = useForm<DocumentsForm>({
    resolver: zodResolver(formSchema),
    defaultValues: currentRow ?? {
      name: '',
    },
  });

  const onSubmit = (data: DocumentsForm) => {
    setLoading(true);

    let promise: Promise<R<boolean>>;
    if (isUpdate) {
      promise = docApi.update({ ...currentRow!, name: data.name });
    } else {
      promise = docApi.add({ name: data.name, knowledge_id: knowledge!.id });
    }
    promise
      .then((res) => {
        if (res.code === 200 && res.data) {
          // do something with the form data
          onOpenChange(false);
          form.reset();
          toast({
            title: isUpdate
              ? 'Document updated successfully'
              : 'Document created successfully',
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
          <SheetTitle>{isUpdate ? 'Update' : 'Create'} Document</SheetTitle>
          <SheetDescription>
            {isUpdate
              ? 'Update the document by providing necessary info.'
              : 'Add a new document by providing necessary info.'}
            Click save when you&apos;re done.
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
