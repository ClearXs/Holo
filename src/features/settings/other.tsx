'use client';

import { Config } from '@/services/config';
import ContentSection from './components/content-section';
import { SettingsProps } from './settings';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { debounce } from 'lodash';
import { ScrollArea } from '@/components/ui/scroll-area';

export type SettingsOtherProps = {
  config: Config;
  updateConfig: SettingsProps['updateConfig'];
};

const otherFormSchema = z.object({
  host: z.string(),
  public_key: z.string(),
  secret_key: z.string(),
});

type OtherFormValues = z.infer<typeof otherFormSchema>;

export default function SettingsOther({
  config,
  updateConfig,
}: SettingsOtherProps) {
  const form = useForm<OtherFormValues>({
    resolver: zodResolver(otherFormSchema),
    defaultValues: {
      host: config?.langfuse?.host || '',
      public_key: config?.langfuse?.public_key || '',
      secret_key: config?.langfuse?.secret_key || '',
    },
    mode: 'onChange',
  });

  async function onSubmit(data: OtherFormValues) {
    const newConfig = {
      ...config,
      langfuse: {
        host: data.host,
        public_key: data.public_key,
        secret_key: data.secret_key,
      },
    };
    updateConfig(newConfig);
  }
  return (
    <ContentSection title='Other' desc='Configures the langfuse'>
      <ScrollArea className='flex-1 -mx-1 px-3'>
        <Form {...form}>
          <form
            onSubmit={debounce(form.handleSubmit(onSubmit), 500)}
            className='space-y-8'
          >
            <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
              Langfuse Configuration
            </h4>
            <FormField
              control={form.control}
              name='host'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Host</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='https://langfuse.example.com'
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='public_key'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Public Key</FormLabel>
                  <FormControl>
                    <Input placeholder='Enter your public key' {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='secret_key'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Secret Key</FormLabel>
                  <FormControl>
                    <Input
                      type='password'
                      placeholder='Enter your secret key'
                      {...field}
                    />
                  </FormControl>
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
