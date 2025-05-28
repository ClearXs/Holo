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
  DialogTrigger,
} from '@/components/ui/dialog';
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
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { IconBackspace, IconPlayerEject, IconPlus } from '@tabler/icons-react';
import useConfigStore from '@/store/config';
import { Textarea } from '@/components/ui/textarea';
import useGraphSchemaApi from '@/services/graph-schema';

const formSchema = z.object({
  file: z.instanceof(FileList).refine((files) => files.length > 0, {
    message: 'Please upload a file',
  }),
  prompt: z.string(),
});

interface Props {
  knowledgeId: string;
  onJsonSchemaExtracted?: (jsonSchema: Record<string, any>) => void;
}

export default function ExtractionJsonSchemaDialog({
  knowledgeId,
  onJsonSchemaExtracted,
}: Props) {
  const config = useConfigStore((state) => state.config);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      file: undefined,
      prompt: config!.prompts.extraction_json_schema_prompt,
    },
  });

  const [loading, setLoading] = useState(false);
  const graphSchemaApi = useGraphSchemaApi();

  const [open, setOpen] = useState(false);

  const fileRef = form.register('file');

  const onSubmit = () => {
    const file = form.getValues('file');
    const prompt = form.getValues('prompt');
    setLoading(true);
    graphSchemaApi
      .to_json_schema(knowledgeId, prompt, [...file])
      .then((res) => {
        if (res.code === 200) {
          toast({
            title: 'Extraction Json Schema successfully',
          });
          setOpen(false);
          onJsonSchemaExtracted?.(res.data);
          form.setValue('file', null);
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size='sm' variant='outline'>
          <IconPlus className='h-4 w-4' /> Quick Generate
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className='text-left'>
          <DialogTitle>Extract Json Schema From File</DialogTitle>
          <DialogDescription>
            Import quickly from a file.
            <p>
              You can upload documents (pdf, docx etc.) system will be
              extracting documents to json schema.
            </p>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='extraction-json-schema-form'
            onSubmit={form.handleSubmit(onSubmit)}
          >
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
                      accept='.pdf, .doc, .docx, .xls, .xlsx, .ppt, .pptx, .txt'
                    />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    Upload a file to extract json schema from it.
                    <p className='text-xs text-muted-foreground'>
                      Supported formats: pdf, docx, txt, csv, json
                    </p>
                  </FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='prompt'
              render={({ field }) => (
                <FormItem className='mb-2 space-y-1'>
                  <FormLabel>Prompt</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      placeholder='Enter a prompt'
                      onChange={(e) => field.onChange(e.target.value)}
                      value={field.value}
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    Extraction json schema prompt.
                  </FormDescription>
                </FormItem>
              )}
            />
          </form>
        </Form>
        <DialogFooter className='gap-2 sm:gap-0'>
          <DialogClose asChild>
            <Button variant='outline'>
              <IconBackspace />
              Close
            </Button>
          </DialogClose>
          <Button
            type='submit'
            form='extraction-json-schema-form'
            disabled={loading}
          >
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <IconPlayerEject />
            )}
            Extraction
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
