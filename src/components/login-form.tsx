import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { zodResolver } from '@hookform/resolvers/zod';

import { z } from 'zod';
import { useForm } from 'react-hook-form';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from './ui/form';
import { IconLock, IconUser } from '@tabler/icons-react';
import { Label } from './ui/label';

const formSchema = z.object({
  username: z.string().min(2).max(50),
  password: z.string().min(2),
});

export default function LoginForm({
  className,
  onSubmit,
}: React.ComponentPropsWithoutRef<'div'> & {
  onSubmit: (values: z.infer<typeof formSchema>) => void;
}) {
  // 1. Define your form.
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      username: '',
    },
  });

  return (
    <div className={cn('flex flex-col gap-6', className)}>
      <div className='flex flex-col items-center gap-2 text-center'>
        <h1 className='text-2xl font-bold'>Login to your account</h1>
        <p className='text-balance text-sm text-muted-foreground'>
          Enter your email below to login to your account
        </p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8'>
          <FormField
            control={form.control}
            name='username'
            render={({ field }) => (
              <FormItem>
                <FormLabel>Username</FormLabel>
                <FormControl>
                  <div className='relative'>
                    <IconUser className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                    <Input
                      placeholder='username'
                      {...field}
                      className='pl-10'
                    />
                  </div>
                </FormControl>
                <FormDescription>This is your login username.</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='password'
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <div className='flex items-center justify-between'>
                    <Label htmlFor='password'>Password</Label>
                    <Button variant='link' className='p-0 h-auto text-sm'>
                      Forgot password?
                    </Button>
                  </div>
                </FormLabel>
                <FormControl>
                  <div className='relative'>
                    <IconLock className='absolute left-3 top-3 h-4 w-4 text-gray-400' />
                    <Input
                      id='password'
                      type='password'
                      placeholder='password'
                      {...field}
                      className='pl-10'
                    />
                  </div>
                </FormControl>
                <FormMessage />
                <FormDescription>This is your login password.</FormDescription>
              </FormItem>
            )}
          />
          <Button type='submit' className='w-full'>
            login
          </Button>
        </form>
      </Form>
    </div>
  );
}
