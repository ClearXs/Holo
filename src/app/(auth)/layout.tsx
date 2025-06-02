'use client';

import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { SearchProvider } from '@/context/search-context';
import { Header } from '@/components/layout/header';
import { ThemeSwitch } from '@/components/theme-switch';
import { Search } from '@/components/search';
import useLLMApi from '@/services/llm';
import { toast } from '@/hooks/use-toast';
import { LLMProvider } from '@/context/llm-context';
import useModelStore from '@/store/model';
import useConfigApi from '@/services/config';
import useConfigStore from '@/store/config';
import useUserStore from '@/store/user';
import Cookies from 'js-cookie';
import * as auth from '@/constant/auth';
import { TabNavigation } from '@/components/layout/tab-navigator';
import { useRouter } from 'next/navigation';
import SettingsDialog from '@/features/settings/settings-dialog';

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
  const router = useRouter();

  const llmApi = useLLMApi();
  const configApi = useConfigApi();

  const setModels = useModelStore((state) => state.setModels);
  const setVendors = useModelStore((state) => state.setVendors);
  const setConfig = useConfigStore((state) => state.setConfig);
  const setUser = useUserStore((state) => state.setUser);
  const user = useUserStore((state) => state.user);

  const handleLogout = async () => {
    return fetch('/api/oauth2/logout')
      .then((res) => res.json())
      .then((result) => {
        const { code, message } = result;
        if (code === 200) {
          setUser(null);
          // remove token and authentication
          Cookies.remove(auth.Authentication);
          Cookies.remove(auth.Token);
          router.push('/login');
          return Promise.resolve();
        } else {
          toast({ variant: 'destructive', title: message });
          new Error(message);
        }
      });
  };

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
      } catch (err) {
        toast({ variant: 'destructive', title: String(err) });
      }
    }

    loadAll();
  }, []);

  return initial ? (
    <SearchProvider>
      <div className='flex h-[100dvh] w-full overflow-hidden'>
        <SidebarProvider>
          <AppSidebar
            onLogout={handleLogout}
            user={{
              name: user?.username,
              email: user?.email,
              avatar: user?.avatar,
            }}
          />
          <main className='flex flex-col flex-1 min-w-0'>
            <Header>
              <TabNavigation />
              <div className='ml-auto flex items-center space-x-4'>
                <Search />
                <ThemeSwitch />
              </div>
            </Header>
            <div className='flex-1 overflow-hidden'>{children}</div>
          </main>
          <SettingsDialog />
        </SidebarProvider>
      </div>
    </SearchProvider>
  ) : (
    <div className='h-full w-full absolute flex justify-center items-center'>
      <Progress className='w-[20%] h-4' value={progress}></Progress>
    </div>
  );
};
