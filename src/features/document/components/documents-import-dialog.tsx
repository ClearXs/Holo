'use client';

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
import useDocApi from '@/services/doc';
import useKnowledgeStore from '@/store/knowledge';
import { useState } from 'react';
import { useDocuments } from '../context/documents-context';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  file: z.instanceof(FileList).refine((files) => files.length > 0, {
    message: 'Please upload a file',
  }),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function DocumentsImportDialog({ open, onOpenChange }: Props) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { file: undefined },
  });

  const [loading, setLoading] = useState(false);
  const docApi = useDocApi();
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  const documents = useDocuments();

  const fileRef = form.register('file');

  const onSubmit = () => {
    const file = form.getValues('file');
    if (file && file[0]) {
      setLoading(true);
      docApi
        .upload(knowledge!.id, [file[0]])
        .then((res) => {
          if (res.code === 200) {
            toast({
              title: 'File imported successfully',
              description: res.msg,
            });
            documents.refresh();
            onOpenChange(false);
          } else {
            toast({ variant: 'destructive', content: res.msg });
          }
        })
        .finally(() => setLoading(false));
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
          <DialogTitle>Import Documents</DialogTitle>
          <DialogDescription>
            Import documents quickly from a file.
            <p>You can upload </p>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='document-import-form'
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name='file'
              render={() => (
                <FormItem className='mb-2 space-y-1'>
                  <FormLabel>File</FormLabel>
                  <FormControl>
                    <Input type='file' {...fileRef} className='h-8' accept='' />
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
          <Button type='submit' form='document-import-form' disabled={loading}>
            {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            Import
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
