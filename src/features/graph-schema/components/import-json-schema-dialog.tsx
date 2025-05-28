'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import {
  IconBackspace,
  IconPlayerEject,
  IconTableImport,
} from '@tabler/icons-react';
import { Textarea } from '@/components/ui/textarea';
import {
  BundledLanguage,
  CodeBlock,
  CodeBlockBody,
  CodeBlockContent,
  CodeBlockItem,
} from '@/components/ui/kibo-ui/code-block';

const formSchema = z.object({
  json_schema: z.string(),
});

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  jsonSchema?: Record<string, any>;
  onJsonSchemaImport?: (jsonSchema: Record<string, any>) => void;
}

export default function ImportJsonSchemaDialog({
  open,
  onOpenChange,
  jsonSchema,
  onJsonSchemaImport,
}: Props) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      json_schema: (jsonSchema && JSON.stringify(jsonSchema, null, 2)) || '',
    },
  });

  const [loading, setLoading] = useState(false);

  const onSubmit = () => {
    setLoading(true);
    const json_schema = form.getValues('json_schema');
    onJsonSchemaImport?.(JSON.parse(json_schema));
    onOpenChange(false);
    setLoading(false);
    form.setValue('json_schema', '');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button size='sm' variant='outline'>
          <IconTableImport className='h-4 w-4' /> Import
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className='text-left'>
          <DialogTitle>Import Json Schema</DialogTitle>
          <DialogDescription>
            Import quickly from a file.
            <p>
              You can upload documents (pdf, docx etc.) system will be
              extracting documents to json schema
            </p>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='import-json-schema-form'
            onSubmit={form.handleSubmit(onSubmit)}
          >
            <FormField
              control={form.control}
              name='json_schema'
              render={({ field }) => (
                <FormItem className='mb-2 space-y-1'>
                  <FormLabel>JSON Schema</FormLabel>
                  <FormControl>
                    {/* <Textarea
                      {...field}
                      placeholder='Enter a prompt'
                      onChange={(e) => field.onChange(e.target.value)}
                      value={field.value}
                      style={{ height: '200px' }}
                    /> */}
                    <CodeBlock
                      data={[
                        { language: 'json', code: field.value, filename: '' },
                      ]}
                      defaultValue={'json'}
                    >
                      <CodeBlockBody>
                        {(item) => (
                          <CodeBlockItem
                            key={item.language}
                            value={item.language}
                          >
                            <CodeBlockContent
                              contentEditable
                              onChange={(v) => {
                                field.onChange(v);
                              }}
                              language={item.language as BundledLanguage}
                            >
                              {item.code}
                            </CodeBlockContent>
                          </CodeBlockItem>
                        )}
                      </CodeBlockBody>
                    </CodeBlock>
                  </FormControl>
                  <FormMessage />
                  <FormDescription>Extraction json schema.</FormDescription>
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
            form='import-json-schema-form'
            disabled={loading}
          >
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <IconPlayerEject />
            )}
            Import
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
