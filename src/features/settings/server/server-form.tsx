'use client';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import useConfigStore from '@/store/config';
import useConfigApi from '@/services/config';
import { useState } from 'react';
import { Loader2 } from 'lucide-react';

const serverFormSchema = z.object({
  data_dir: z.string(),
});

type ServerFormValues = z.infer<typeof serverFormSchema>;

// This can come from your database or API.
const defaultValues: Partial<ServerFormValues> = {
  data_dir: '/data',
};

export default function ServerForm() {
  const [loading, setLoading] = useState<boolean>(false);
  const config = useConfigStore((state) => state.config);
  const setConfig = useConfigStore((state) => state.setConfig);
  const configApi = useConfigApi();

  const form = useForm<ServerFormValues>({
    resolver: zodResolver(serverFormSchema),
    defaultValues: { data_dir: config?.data_dir || defaultValues.data_dir },
    mode: 'onChange',
  });

  function onSubmit(data: ServerFormValues) {
    setLoading(true);
    configApi
      .write({ ...config, data_dir: data.data_dir })
      .then((res) => {
        if (res.code === 200) {
          toast({
            title: 'Update Data Directory successfully',
          });
          setConfig({ ...config, data_dir: data.data_dir });
        } else {
          toast({ variant: 'destructive', title: res.msg });
        }
      })
      .finally(() => setLoading(false));
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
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
        <Button type='submit' disabled={loading}>
          {loading && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
          Update server
        </Button>
      </form>
    </Form>
  );
}
