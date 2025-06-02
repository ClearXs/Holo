'use client';

import { Config } from '@/services/config';
import ContentSection from './components/content-section';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { SettingsProps } from './settings';
import { debounce } from 'lodash';
import { ScrollArea } from '@/components/ui/scroll-area';

const serverFormSchema = z.object({
  data_dir: z.string(),
});

type ServerFormValues = z.infer<typeof serverFormSchema>;

// This can come from your database or API.
const defaultValues: Partial<ServerFormValues> = {
  data_dir: '/data',
};

export type SettingsServerProps = {
  config: Config;
  updateConfig: SettingsProps['updateConfig'];
};

export default function SettingsServer({
  config,
  updateConfig,
}: SettingsServerProps) {
  const form = useForm<ServerFormValues>({
    resolver: zodResolver(serverFormSchema),
    defaultValues: { data_dir: config?.data_dir || defaultValues.data_dir },
    mode: 'onChange',
  });

  function onSubmit(data: ServerFormValues) {
    const newConfig: Config = { ...config, data_dir: data.data_dir };
    updateConfig(newConfig);
  }

  return (
    <ContentSection
      title='Server'
      desc='Configures the environment, including endpoints, authentication, and data directories for optimal operation.'
    >
      <ScrollArea className='flex-1 -mx-1 px-3'>
        <Form {...form}>
          <form
            onChange={debounce(form.handleSubmit(onSubmit), 500)}
            className='space-y-8'
          >
            <FormField
              control={form.control}
              name='data_dir'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>DataDir</FormLabel>
                  <FormControl>
                    <Input placeholder='Enter data directory' {...field} />
                  </FormControl>
                  <FormDescription>
                    Directory path for storing files or service data.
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
