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
  const [loadModels, setLoadModels] = useState(false);

  const llmApi = useLLMApi();

  const setModels = useModelStore((state) => state.setModels);
  const setVendors = useModelStore((state) => state.setVendors);

  useEffect(() => {
    // first step load available models
    setLoadModels(true);
    setProgress(20);
    llmApi
      .listModels()
      .then((res) => {
        if (res.code === 200) {
          setModels(res.data);
          return llmApi.listVendors().then();
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: res.msg,
          });
        }
      })
      .then((res) => {
        if (res?.code === 200) {
          setVendors(res?.data);
          const a1 = setTimeout(() => {
            setProgress(30);
          }, 200);

          const a2 = setTimeout(() => {
            setProgress(70);
          }, 400);

          const a3 = setTimeout(() => {
            setProgress(100);
          }, 600);

          const processInterval = setTimeout(() => {
            setInitial(true);
            clearTimeout(a1);
            clearTimeout(a2);
            clearTimeout(a3);
            clearTimeout(processInterval);
          }, 1000);
        } else {
          toast({
            variant: 'destructive',
            title: 'Error',
            description: res?.msg,
          });
        }
      })
      .finally(() => setLoadModels(false));
  }, []);

  return initial ? (
    <SearchProvider>
      <SidebarProvider>
        <AppSidebar />
        <main className='flex flex-col w-full h-full'>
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
      {loadModels && (
        <span className='truncate text-sm font-medium'>load models</span>
      )}
    </div>
  );
};
