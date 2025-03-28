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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [progress, setProgress] = useState(10);
  const [initial, setInitial] = useState<boolean>(false);

  useEffect(() => {
    const a1 = setTimeout(() => {
      setProgress(20);
    }, 100);

    const a2 = setTimeout(() => {
      setProgress(30);
    }, 200);

    const a3 = setTimeout(() => {
      setProgress(70);
    }, 500);

    const processInterval = setTimeout(() => {
      setInitial(true);
      clearTimeout(a1);
      clearTimeout(a2);
      clearTimeout(a3);
      clearTimeout(processInterval);
    }, 1000);
  }, []);
  return (
    <>
      {initial ? (
        <Layout>{children}</Layout>
      ) : (
        <div className='h-[100%] w-[100%] justify-center items-center flex'>
          <Progress className='w-[20%] h-4' value={progress}></Progress>
        </div>
      )}
    </>
  );
}

const Layout: React.FC<
  Readonly<{
    children: React.ReactNode;
  }>
> = ({ children }) => {
  return (
    <SearchProvider>
      <SidebarProvider>
        <AppSidebar />
        <main className='flex flex-col w-[100%] h-[100vh]'>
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
  );
};
