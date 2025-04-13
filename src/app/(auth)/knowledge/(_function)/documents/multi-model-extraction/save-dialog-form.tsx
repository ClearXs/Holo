'use client';

import { z } from 'zod';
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
import { Textarea } from '@/components/ui/textarea';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import useDocApi, { ChunkParams } from '@/services/doc';

type Props = {
  open: boolean;
  onOpenChange: (val: boolean) => void;
  onSaveSuccess: () => void;
  knowledgeId: string;
  chunkParams: ChunkParams;
};

const databaseFormSchema = z.object({
  name: z.string().min(1, 'Name must be at least 1 character.'),
});

type DatabaseFormValues = z.infer<typeof databaseFormSchema>;

export default function SaveDialogForm({
  open,
  onOpenChange,
  onSaveSuccess,
  knowledgeId,
  chunkParams,
}: Props) {
  const [loading, setLoading] = useState<boolean>(false);
  const docApi = useDocApi();

  const form = useForm<DatabaseFormValues>({
    resolver: zodResolver(databaseFormSchema),
    defaultValues: {
      name: '',
    },
    mode: 'onChange',
  });

  async function onSubmit(data: DatabaseFormValues) {
    setLoading(true);
    docApi
      .addAndProcess({
        chunk_params: JSON.stringify(chunkParams),
        knowledge_id: knowledgeId,
        name: data.name,
      })
      .then((res) => {
        if (res.code === 200 && res.data) {
          toast({
            title: 'Success',
            description: 'Documents saved successfully.',
          });
          onOpenChange(false);
          onSaveSuccess();
        } else {
          toast({
            variant: 'destructive',
            title: 'Failed',
            description: res.msg,
          });
        }
      })
      .finally(() => setLoading(false));
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        onOpenChange(val);
        form.reset();
      }}
    >
      <DialogContent className='gap-2 sm:max-w-xl'>
        <DialogHeader className='text-left'>
          <DialogTitle>Save Documents</DialogTitle>
          <DialogDescription></DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='document-save'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-8'
          >
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Textarea placeholder='Enter Input name' {...field} />
                  </FormControl>
                  <FormDescription>
                    A name that identifies the document being saved.
                  </FormDescription>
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
          <Button type='submit' form='document-save' disabled={loading}>
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
