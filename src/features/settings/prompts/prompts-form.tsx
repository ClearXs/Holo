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
import useConfigStore from '@/store/config';
import useConfigApi from '@/services/config';
import { Loader2 } from 'lucide-react';
import { useForm } from 'react-hook-form';

const databaseFormSchema = z.object({
  keyword_extract_prompt: z.string().optional(),
  rewrite_query_prompt: z.string().optional(),
  recognition_docs_prompt: z.string().optional(),
  recognition_picture_prompt: z.string().optional(),
  recognition_audio_prompt: z.string().optional(),
  qa_text_prompt: z.string().optional(),
});

type DatabaseFormValues = z.infer<typeof databaseFormSchema>;

export default function DatabaseForm() {
  const [loading, setLoading] = useState<boolean>(false);
  const config = useConfigStore((state) => state.config);
  const setConfig = useConfigStore((state) => state.setConfig);
  const configApi = useConfigApi();

  const form = useForm<DatabaseFormValues>({
    resolver: zodResolver(databaseFormSchema),
    defaultValues: {
      keyword_extract_prompt: config?.prompts?.keyword_extract_prompt || '',
      rewrite_query_prompt: config?.prompts?.rewrite_query_prompt || '',
      recognition_docs_prompt: config?.prompts?.recognition_docs_prompt || '',
      recognition_picture_prompt:
        config?.prompts?.recognition_picture_prompt || '',
      recognition_audio_prompt: config?.prompts?.recognition_audio_prompt || '',
      qa_text_prompt: config?.prompts?.qa_text_prompt || '',
    },
    mode: 'onChange',
  });

  async function onSubmit(data: DatabaseFormValues) {
    setLoading(true);
    try {
      const updatedConfig = {
        ...config,
        prompts: {
          keyword_extract_prompt: data.keyword_extract_prompt,
          rewrite_query_prompt: data.rewrite_query_prompt,
          recognition_docs_prompt: data.recognition_docs_prompt,
          recognition_picture_prompt: data.recognition_picture_prompt,
          recognition_audio_prompt: data.recognition_audio_prompt,
          qa_text_prompt: data.qa_text_prompt,
        },
      };

      await configApi.write(updatedConfig);
      setConfig(updatedConfig);

      toast({
        title: 'Configuration updated successfully!',
        description: 'Your database and vector store settings have been saved.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to update configuration',
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
        <FormField
          control={form.control}
          name='keyword_extract_prompt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Keyword Extract Prompt</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Enter Input keyword extract prompt'
                  {...field}
                />
              </FormControl>
              <FormDescription>
                A prompt that guides the system to extract keywords from input
                text.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='rewrite_query_prompt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Rewrite Query Prompt</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Enter Input rewrite query prompt'
                  {...field}
                />
              </FormControl>
              <FormDescription>
                prompt used to guide the system in rewriting or improving a user
                query.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='recognition_docs_prompt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recognition docs prompt</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Enter recognition docs prompt'
                  {...field}
                />
              </FormControl>
              <FormDescription>
                prompt used to help the system recognize and understand
                documents.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='recognition_picture_prompt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recognition pictures prompt</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Enter recognition pictures prompt'
                  {...field}
                />
              </FormControl>
              <FormDescription>
                prompt that helps the system analyze and understand a picture.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='recognition_audio_prompt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Recognition Audio Prompt</FormLabel>
              <FormControl>
                <Textarea
                  placeholder='Enter recognition audio prompt'
                  {...field}
                />
              </FormControl>
              <FormDescription>
                prompt that helps the system analyze and understand audio input.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='qa_text_prompt'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Q&A Text Prompt</FormLabel>
              <FormControl>
                <Textarea placeholder='Enter qa text prompt' {...field} />
              </FormControl>
              <FormDescription>
                Text prompt used to generate or retrieve QA pairs.
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type='submit' disabled={loading}>
          {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
          Update Configuration
        </Button>
      </form>
    </Form>
  );
}
