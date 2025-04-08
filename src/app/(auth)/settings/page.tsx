'use client';

import {
  IconFilter,
  IconKey,
  IconPalette,
  IconServer,
  IconTool,
  IconUser,
} from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import SidebarNav from '@/components/sidebar-nav';
import SettingsProfile from '@/features/settings/profile';
import SettingsAccount from '@/features/settings/account/page';
import SettingsAppearance from '@/features/settings/appearance/page';
import SettingsNotifications from '@/features/settings/notifications';
import SettingsDisplay from '@/features/settings/display';
import Vendors from '@/features/vendors/Vendors';
import useModelStore from '@/store/model';

const sidebarNavItems = [
  {
    key: 'profile',
    title: 'Profile',
    icon: <IconUser size={18} />,
  },
  {
    key: 'account',
    title: 'Account',
    icon: <IconTool size={18} />,
  },
  {
    key: 'appearance',
    title: 'Appearance',
    icon: <IconPalette size={18} />,
  },
  {
    key: 'server',
    title: 'Server',
    icon: <IconServer size={18} />,
  },
  {
    key: 'ApiKey',
    title: 'ApiKey',
    icon: <IconKey size={18} />,
  },
  {
    key: 'other',
    title: 'Other',
    icon: <IconFilter size={18} />,
  },
];

export default function Settings() {
  const [selectKey, setSelectKey] = useState('profile');
  const vendors = useModelStore((state) => state.vendors);

  return (
    <>
      <div className='space-y-0.5'>
        <h1 className='text-2xl font-bold tracking-tight md:text-3xl'>
          Settings
        </h1>
        <p className='text-muted-foreground'>
          Manage your account settings and set e-mail preferences.
        </p>
      </div>
      <Separator className='my-4 lg:my-6' />
      <div className='flex flex-1 flex-col space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-x-12 lg:space-y-0'>
        <aside className='top-0 lg:sticky lg:w-1/5'>
          <SidebarNav
            items={sidebarNavItems}
            selectKey={selectKey}
            onSelectKey={setSelectKey}
          />
        </aside>
        <div className='flex overflow-y-hidden p-1 pr-4'>
          {selectKey === 'profile' && <SettingsProfile />}
          {selectKey === 'account' && <SettingsAccount />}
          {selectKey === 'appearance' && <SettingsAppearance />}
          {selectKey === 'ApiKey' && <Vendors vendors={vendors} />}
          {selectKey === 'display' && <SettingsDisplay />}
        </div>
      </div>
    </>
  );
}
