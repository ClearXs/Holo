'use client';

import ContentSection from './components/content-section';
import { SettingsProps } from './settings';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { useForm } from 'react-hook-form';
import { debounce } from 'lodash';
import { Config } from '@/services/config';
import { ScrollArea } from '@/components/ui/scroll-area';

export type SettingsPromptsProps = {
  config: Config;
  updateConfig: SettingsProps['updateConfig'];
};

const databaseFormSchema = z.object({
  keyword_extract_prompt: z.string().optional(),
  rewrite_query_prompt: z.string().optional(),
  recognition_docs_prompt: z.string().optional(),
  recognition_picture_prompt: z.string().optional(),
  recognition_audio_prompt: z.string().optional(),
  qa_text_prompt: z.string().optional(),
  extraction_json_schema_prompt: z.string().optional(),
  json_schema_to_json_prompt: z.string().optional(),
  document_summary_prompt: z.string().optional(),
  concise_for_content: z.string().optional(),
});

type DatabaseFormValues = z.infer<typeof databaseFormSchema>;

export default function SettingsPrompts({
  config,
  updateConfig,
}: SettingsPromptsProps) {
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
      extraction_json_schema_prompt:
        config?.prompts?.extraction_json_schema_prompt || '',
      json_schema_to_json_prompt:
        config?.prompts?.json_schema_to_json_prompt || '',
      document_summary_prompt: config?.prompts?.document_summary_prompt || '',
      concise_for_content: config?.prompts?.concise_for_content || '',
    },
    mode: 'onChange',
  });

  async function onSubmit(data: DatabaseFormValues) {
    const newConfig: Config = {
      ...config,
      prompts: {
        keyword_extract_prompt: data.keyword_extract_prompt!,
        rewrite_query_prompt: data.rewrite_query_prompt!,
        recognition_docs_prompt: data.recognition_docs_prompt!,
        recognition_picture_prompt: data.recognition_picture_prompt!,
        recognition_audio_prompt: data.recognition_audio_prompt!,
        qa_text_prompt: data.qa_text_prompt!,
        extraction_json_schema_prompt: data.extraction_json_schema_prompt!,
        json_schema_to_json_prompt: data.json_schema_to_json_prompt!,
        document_summary_prompt: data.document_summary_prompt!,
        concise_for_content: data.concise_for_content!,
      },
    };
    updateConfig(newConfig);
  }

  return (
    <ContentSection title='Default Prompts' desc='Configures system prompts'>
      <ScrollArea className='flex-1 -mx-1 px-3'>
        <Form {...form}>
          <form
            onChange={debounce(form.handleSubmit(onSubmit), 500)}
            className='space-y-8'
          >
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
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    A prompt that guides the system to extract keywords from
                    input text.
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
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    prompt used to guide the system in rewriting or improving a
                    user query.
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
                      style={{ height: '200px' }}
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
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    prompt that helps the system analyze and understand a
                    picture.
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
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    prompt that helps the system analyze and understand audio
                    input.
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
                    <Textarea
                      placeholder='Enter qa text prompt'
                      {...field}
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    Text prompt used to generate or retrieve QA pairs.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='extraction_json_schema_prompt'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Extraction JSON Schema Prompt</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Enter extraction json schema prompt'
                      {...field}
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    prompt that guides the system in extracting data into a JSON
                    schema.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='json_schema_to_json_prompt'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>JSON Schema to JSON Prompt</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Enter JSON schema to JSON prompt'
                      {...field}
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    prompt that guides the system in converting a JSON schema
                    into a JSON object.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='document_summary_prompt'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Document Summary Prompt</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Enter document summary prompt'
                      {...field}
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    prompt that guides the system in summarizing a document.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='concise_for_content'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Concise for Content</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder='Enter concise content prompt'
                      {...field}
                      style={{ height: '200px' }}
                    />
                  </FormControl>
                  <FormDescription>
                    prompt that concise for content.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </ScrollArea>
    </ContentSection>
  );
}
