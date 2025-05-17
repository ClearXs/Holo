'use client';

import { GalleryVerticalEnd } from 'lucide-react';
import LoginForm from '@/components/login-form';
import Cookies from 'js-cookie';
import * as auth from '@/constant/auth';
import { useRouter } from 'next/navigation';
import React from 'react';
import Spinner from '@/components/spinner';
import { toast } from '@/hooks/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SmsForm from '@/components/sms-form';
import { Button } from '@/components/ui/button';

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = React.useState(false);

  const handleLogin = (username: string, password: string) => {
    setLoading(true);
    fetch('/api/oauth2/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
      .then((res) => {
        if (res.status === 200) {
          return res.json().then((result) => {
            const { code, message, data } = result;
            if (code === 200) {
              Cookies.set(auth.Authentication, JSON.stringify(data));
              Cookies.set(auth.Token, data.tokenValue);
              router.push('/agent');
              setLoading(false);
            } else {
              toast({
                title: 'Login Failed',
                description: message,
                variant: 'destructive',
              });
            }
          });
        } else {
          throw new Error(res.statusText);
        }
      })
      .catch((err) => {
        toast({
          title: 'Login Failed',
          description: err.message,
          variant: 'destructive',
        });
      })
      .finally(() => setLoading(false));
  };

  return (
    <>
      <div className='grid min-h-svh lg:grid-cols-2'>
        <div className='flex flex-col gap-4 p-6 md:p-10'>
          <div className='flex justify-center gap-2 md:justify-start'>
            <a href='#' className='flex items-center gap-2 font-medium'>
              <div className='flex h-6 w-6 items-center justify-center rounded-md bg-primary text-primary-foreground'>
                <GalleryVerticalEnd className='size-4' />
              </div>
              ClearXs Teams.
            </a>
          </div>
          <div className='flex flex-1 items-center justify-center'>
            <div className='flex flex-col gap-2 w-full max-w-xs'>
              <Tabs defaultValue='password' className='w-full'>
                <TabsList className='grid w-full grid-cols-2 mb-6'>
                  <TabsTrigger value='password'>Password Login</TabsTrigger>
                  <TabsTrigger value='verification'>
                    Verification Code
                  </TabsTrigger>
                </TabsList>
                <TabsContent value='password'>
                  <LoginForm
                    onSubmit={(values) => {
                      handleLogin(values.username, values.password);
                    }}
                  />
                </TabsContent>
                <TabsContent value='verification'>
                  <SmsForm />
                </TabsContent>
              </Tabs>
              <div className='relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border'>
                <span className='relative z-10 bg-background px-2 text-muted-foreground'>
                  Or continue with
                </span>
              </div>
              <Button variant='outline' className='w-full'>
                <svg viewBox='0 0 1024 1024' version='1.1'>
                  <path
                    d='M690.1 377.4c5.9 0 11.8 0.2 17.6 0.5-24.4-128.7-158.3-227.1-319.9-227.1C209 150.8 64 271.4 64 420.2c0 81.1 43.6 154.2 111.9 203.6 5.5 3.9 9.1 10.3 9.1 17.6 0 2.4-0.5 4.6-1.1 6.9-5.5 20.3-14.2 52.8-14.6 54.3-0.7 2.6-1.7 5.2-1.7 7.9 0 5.9 4.8 10.8 10.8 10.8 2.3 0 4.2-0.9 6.2-2l70.9-40.9c5.3-3.1 11-5 17.2-5 3.2 0 6.4 0.5 9.5 1.4 33.1 9.5 68.8 14.8 105.7 14.8 6 0 11.9-0.1 17.8-0.4-7.1-21-10.9-43.1-10.9-66 0-135.8 132.2-245.8 295.3-245.8z m-194.3-86.5c23.8 0 43.2 19.3 43.2 43.1s-19.3 43.1-43.2 43.1c-23.8 0-43.2-19.3-43.2-43.1s19.4-43.1 43.2-43.1z m-215.9 86.2c-23.8 0-43.2-19.3-43.2-43.1s19.3-43.1 43.2-43.1 43.2 19.3 43.2 43.1-19.4 43.1-43.2 43.1z'
                    p-id='4265'
                  ></path>
                  <path
                    d='M866.7 792.7c56.9-41.2 93.2-102 93.2-169.7 0-124-120.8-224.5-269.9-224.5-149 0-269.9 100.5-269.9 224.5S540.9 847.5 690 847.5c30.8 0 60.6-4.4 88.1-12.3 2.6-0.8 5.2-1.2 7.9-1.2 5.2 0 9.9 1.6 14.3 4.1l59.1 34c1.7 1 3.3 1.7 5.2 1.7 2.4 0 4.7-0.9 6.4-2.6 1.7-1.7 2.6-4 2.6-6.4 0-2.2-0.9-4.4-1.4-6.6-0.3-1.2-7.6-28.3-12.2-45.3-0.5-1.9-0.9-3.8-0.9-5.7 0.1-5.9 3.1-11.2 7.6-14.5zM600.2 587.2c-19.9 0-36-16.1-36-35.9 0-19.8 16.1-35.9 36-35.9s36 16.1 36 35.9c0 19.8-16.2 35.9-36 35.9z m179.9 0c-19.9 0-36-16.1-36-35.9 0-19.8 16.1-35.9 36-35.9s36 16.1 36 35.9c-0.1 19.8-16.2 35.9-36 35.9z'
                    p-id='4266'
                  ></path>
                </svg>
                Login with Wechat
              </Button>
              <div className='text-center text-sm'>
                Don&apos;t have an account?{' '}
                <a href='#' className='underline underline-offset-4'>
                  Sign up
                </a>
              </div>
            </div>
          </div>
        </div>
        <div className='relative hidden bg-muted lg:block'>
          <img
            src='/placeholder.svg'
            alt='Image'
            className='absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale'
          />
        </div>
      </div>
      <Spinner loading={loading} />
    </>
  );
}
