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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import Link from 'next/link';
import { useState } from 'react';
import useConfigStore from '@/store/config';
import useConfigApi from '@/services/config';
import { Loader2 } from 'lucide-react';

const databaseFormSchema = z.object({
  database_host: z.string(),
  database_username: z.string({
    required_error: 'Please select an email to display.',
  }),
  database_password: z.string(),
  database_database: z.string(),

  vector_host: z.string(),
  vector_port: z.number(),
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
      database_host: config?.database?.host || '',
      database_username: config?.database?.username || '',
      database_password: config?.database?.password || '',
      database_database: config?.database?.database || '',
      vector_host: config?.vector_store?.host || '',
      vector_port: config?.vector_store?.port || 0,
    },
    mode: 'onChange',
  });

  async function onSubmit(data: DatabaseFormValues) {
    setLoading(true);
    try {
      // 更新配置
      const updatedConfig = {
        ...config,
        database: {
          host: data.database_host,
          username: data.database_username,
          password: data.database_password,
          database: data.database_database,
        },
        vector_store: {
          host: data.vector_host,
          port: data.vector_port,
        },
      };

      // 调用 API 更新配置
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
          PostgreSQL
        </h4>
        <FormField
          control={form.control}
          name='database_host'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Database Host</FormLabel>
              <FormControl>
                <Input placeholder='localhost' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='database_username'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Database Username</FormLabel>
              <FormControl>
                <Input placeholder='username' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='database_password'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Database Password</FormLabel>
              <FormControl>
                <Input type='password' placeholder='password' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='database_database'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Database Name</FormLabel>
              <FormControl>
                <Input placeholder='database_name' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
          Chroma
        </h4>
        <FormField
          control={form.control}
          name='vector_host'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vector Store Host</FormLabel>
              <FormControl>
                <Input placeholder='localhost' {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name='vector_port'
          render={({ field }) => (
            <FormItem>
              <FormLabel>Vector Store Port</FormLabel>
              <FormControl>
                <Input type='number' placeholder='6333' {...field} />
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
