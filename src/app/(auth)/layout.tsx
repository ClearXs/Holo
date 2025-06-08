'use client';

import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import useLLMApi from '@/services/llm';
import { toast } from '@/hooks/use-toast';
import { LLMProvider } from '@/context/llm-context';
import useModelStore from '@/store/model';
import useConfigApi from '@/services/config';
import useConfigStore from '@/store/config';
import useUserStore from '@/store/user';
import { LayoutProvider } from '@/context/layout-context';

import { toast as sonner } from 'sonner';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <LLMProvider>
      <Layout>{children}</Layout>
    </LLMProvider>
  );
}

const Layout: React.FC<
  Readonly<{
    children: React.ReactNode;
  }>
> = ({ children }) => {
  const [progress, setProgress] = useState(10);
  const [initial, setInitial] = useState<boolean>(false);

  const llmApi = useLLMApi();
  const configApi = useConfigApi();

  const setModels = useModelStore((state) => state.setModels);
  const setVendors = useModelStore((state) => state.setVendors);
  const setConfig = useConfigStore((state) => state.setConfig);
  const setUser = useUserStore((state) => state.setUser);

  const loadUser = async (onStart?: () => void, onFinish?: () => void) => {
    onStart?.();
    try {
      const result = await fetch('/api/oauth2/userinfo').then((res) =>
        res.json()
      );
      const { code, message, data } = result;
      if (code === 200) {
        setUser(data);
      } else {
        toast({ variant: 'destructive', title: message });
      }
    } finally {
      onFinish?.();
    }
  };

  const loadModels = async (onStart?: () => void, onFinish?: () => void) => {
    onStart?.();
    try {
      const res = await llmApi.listModels();
      if (res.code === 200) {
        setModels(res.data);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: res.msg,
        });
      }
    } finally {
      onFinish?.();
    }
  };

  const loadVendors = async (onStart?: () => void, onFinish?: () => void) => {
    onStart?.();
    try {
      const res = await llmApi.listVendors();
      if (res.code === 200) {
        setVendors(res.data);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: res.msg,
        });
      }
    } finally {
      onFinish?.();
    }
  };

  const loadConfig = async (onStart?: () => void, onFinish?: () => void) => {
    onStart?.();
    try {
      const res = await configApi.read();
      if (res.code === 200) {
        setConfig(res.data);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: res.msg,
        });
      }
    } finally {
      onFinish?.();
    }
  };

  useEffect(() => {
    // first step load available models

    async function loadAll() {
      try {
        await loadUser(
          () => setProgress(0),
          () => setProgress(20)
        );

        await loadModels(() => setProgress(40));

        await loadVendors(() => setProgress(60));

        await loadConfig(() => setProgress(80));

        setProgress(100);

        setInitial(true);

        sonner.success('Initialization complete');
      } catch (err) {
        toast({ variant: 'destructive', title: String(err) });
      }
    }

    loadAll();
  }, []);

  return initial ? (
    <LayoutProvider>{children}</LayoutProvider>
  ) : (
    <div className='h-full w-full absolute flex justify-center items-center'>
      <Progress className='w-[20%] h-4' value={progress}></Progress>
    </div>
  );
};
