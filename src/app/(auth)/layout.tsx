'use client';

import { useEffect, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { SearchProvider } from '@/context/search-context';
import { Header } from '@/components/layout/header';
import { ThemeSwitch } from '@/components/theme-switch';
import { ProfileDropdown } from '@/components/profile-dropdown';
import { Search } from '@/components/search';
import useLLMApi from '@/services/llm';
import { toast } from '@/hooks/use-toast';
import { LLMProvider } from '@/context/llm-context';
import useModelStore from '@/store/model';
import useConfigApi from '@/services/config';
import useConfigStore from '@/store/config';
import useUserStore from '@/store/user';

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
  const [loading4User, setLoadingUser] = useState<boolean>(false);
  const [loading4Models, setLoading4Models] = useState<boolean>(false);
  const [loading4Config, setLoading4Config] = useState<boolean>(false);
  const [loading4Prompts, setLoading4Prompts] = useState<boolean>(false);

  const llmApi = useLLMApi();
  const configApi = useConfigApi();

  const setModels = useModelStore((state) => state.setModels);
  const setVendors = useModelStore((state) => state.setVendors);
  const setConfig = useConfigStore((state) => state.setConfig);
  const setUser = useUserStore((state) => state.setUser);

  const loadUser = async (onStart?: () => void, onFinish?: () => void) => {
    setLoadingUser(true);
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
      setLoadingUser(false);
      onFinish?.();
    }
  };

  const loadModels = async (onStart?: () => void, onFinish?: () => void) => {
    setLoading4Models(true);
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
      setLoading4Models(false);
      onFinish?.();
    }
  };

  const loadVendors = async (onStart?: () => void, onFinish?: () => void) => {
    setLoading4Prompts(true);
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
      setLoading4Prompts(false);
      onFinish?.();
    }
  };

  const loadConfig = async (onStart?: () => void, onFinish?: () => void) => {
    setLoading4Config(true);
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
      setLoading4Config(false);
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

        await loadModels(
          () => setProgress(20),
          () => setProgress(40)
        );

        await loadVendors(
          () => setProgress(40),
          () => setProgress(60)
        );

        await loadConfig(
          () => setProgress(60),
          () => setProgress(80)
        );

        setProgress(100);

        setInitial(true);
      } catch (err) {
        toast({ variant: 'destructive', title: err });
      }
    }

    loadAll();
  }, []);

  return initial ? (
    <SearchProvider>
      <SidebarProvider>
        <AppSidebar />
        <main className='flex flex-col w-full'>
          <Header>
            <Search />
            <div className='ml-auto flex items-center space-x-4'>
              <ThemeSwitch />
              <ProfileDropdown />
            </div>
          </Header>
          {children}
        </main>
      </SidebarProvider>
    </SearchProvider>
  ) : (
    <div className='h-full w-full justify-center items-center flex flex-col gap-2'>
      <Progress className='w-[20%] h-4' value={progress}></Progress>
      {loading4User && (
        <span className='truncate text-sm font-medium'>load user</span>
      )}
      {loading4Models && (
        <span className='truncate text-sm font-medium'>load models</span>
      )}
      {loading4Config && (
        <span className='truncate text-sm font-medium'>load config</span>
      )}
      {loading4Prompts && (
        <span className='truncate text-sm font-medium'>load prompts</span>
      )}
    </div>
  );
};
