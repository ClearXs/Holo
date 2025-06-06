import { toast } from '@/hooks/use-toast';
import useUserStore from '@/store/user';
import { useRouter } from 'next/navigation';
import { createContext, useMemo, useState } from 'react';
import Cookies from 'js-cookie';
import * as auth from '@/constant/auth';
import { SearchProvider } from './search-context';
import { SidebarProvider } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { Header } from '@/components/layout/header';
import { TabNavigation } from '@/components/layout/tab-navigator';
import { Search } from '@/components/search';
import { ThemeSwitch } from '@/components/theme-switch';
import SettingsDialog from '@/features/settings/settings-dialog';
import React from 'react';

type LayoutContextType = {
  display: boolean;
  show: () => void;
  hide: () => void;
};

const LayoutContext = createContext<LayoutContextType>(null);

interface Props {
  children: React.ReactNode;
}

export const LayoutProvider = ({ children }: Props) => {
  const [hasLayout, setHasLayout] = useState<boolean>(true);

  const router = useRouter();
  const user = useUserStore((state) => state.user);
  const setUser = useUserStore((state) => state.setUser);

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

  const value = useMemo<LayoutContextType>(() => {
    return {
      display: hasLayout,
      show() {
        setHasLayout(true);
      },
      hide() {
        setHasLayout(false);
      },
    };
  }, [hasLayout, user]);

  return (
    <LayoutContext.Provider value={value}>
      {hasLayout ? (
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
        <div className='h-[100dvh] w-full overflow-hidden'>{children}</div>
      )}
    </LayoutContext.Provider>
  );
};

export const useLayout = () => {
  const layoutContext = React.useContext(LayoutContext);

  if (!layoutContext) {
    throw new Error('useSearch has to be used within <LayoutContext.Provider>');
  }

  return layoutContext;
};
