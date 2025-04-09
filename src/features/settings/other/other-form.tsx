'use client';

import { z } from 'zod';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { cn } from '@/lib/utils';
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
import { useState } from 'react';
import useConfigStore from '@/store/config';
import useConfigApi from '@/services/config';
import { Loader2 } from 'lucide-react';

const otherFormSchema = z.object({
  host: z.string(),
  public_key: z.string(),
  secret_key: z.string(),
});

type OtherFormValues = z.infer<typeof otherFormSchema>;
export default function OtherForm() {
  const [loading, setLoading] = useState<boolean>(false);
  const config = useConfigStore((state) => state.config);
  const setConfig = useConfigStore((state) => state.setConfig);
  const configApi = useConfigApi();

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
    setLoading(true);
    try {
      // 更新配置
      const updatedConfig = {
        ...config,
        langfuse: {
          host: data.host,
          public_key: data.public_key,
          secret_key: data.secret_key,
        },
      };

      // 调用 API 更新配置
      await configApi.write(updatedConfig);
      setConfig(updatedConfig);

      toast({
        title: 'Configuration updated successfully!',
        description: 'Your Langfuse settings have been saved.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Failed to update configuration',
        description: 'An error occurred while saving your settings.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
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
                <Input placeholder='https://langfuse.example.com' {...field} />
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
        <Button type='submit' disabled={loading}>
          {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
          Update Configuration
        </Button>
      </form>
    </Form>
  );
}
