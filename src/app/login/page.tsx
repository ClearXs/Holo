'use client';

import { GalleryVerticalEnd } from 'lucide-react';
import { LoginForm } from '@/components/login-form';
import Cookies from 'js-cookie';
import * as auth from '@/constant/auth';
import { useRouter } from 'next/navigation';
import React from 'react';
import Spinner from '@/components/spinner';
import { toast } from '@/hooks/use-toast';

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
              Cookies.set(auth.Authentication, data);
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
            <div className='w-full max-w-xs'>
              <LoginForm
                onSubmit={(values) => {
                  handleLogin(values.username, values.password);
                }}
              />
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
