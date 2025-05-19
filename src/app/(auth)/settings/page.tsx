'use client';

import {
  IconDatabase,
  IconFilter,
  IconKey,
  IconPalette,
  IconServer,
  IconTemplate,
  IconTool,
  IconUser,
} from '@tabler/icons-react';
import { Separator } from '@/components/ui/separator';
import { useState } from 'react';
import SidebarNav from '@/components/sidebar-nav';
import SettingsProfile from '@/features/settings/profile';
import SettingsAccount from '@/features/settings/account/page';
import SettingsAppearance from '@/features/settings/appearance/page';
import useModelStore from '@/store/model';
import SettingsServer from '@/features/settings/server';
import SettingsApiKey from '@/features/settings/api-key';
import SettingsDatabase from '@/features/settings/database';
import SettingsOther from '@/features/settings/other';
import SettingsPrompts from '@/features/settings/prompts';
import { Link1Icon } from '@radix-ui/react-icons';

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
    key: 'database',
    title: 'Database',
    icon: <IconDatabase size={18} />,
  },
  {
    key: 'prompts',
    title: 'Prompts',
    icon: <IconTemplate size={18} />,
  },
  {
    key: 'mcp',
    title: 'MCP',
    icon: <Link1Icon />,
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
        <div className='flex overflow-y-hidden p-1 pr-4 w-full'>
          {selectKey === 'profile' && <SettingsProfile />}
          {selectKey === 'account' && <SettingsAccount />}
          {selectKey === 'appearance' && <SettingsAppearance />}
          {selectKey === 'server' && <SettingsServer />}
          {selectKey === 'ApiKey' && <SettingsApiKey />}
          {selectKey === 'database' && <SettingsDatabase />}
          {selectKey === 'prompts' && <SettingsPrompts />}
          {selectKey === 'other' && <SettingsOther />}
        </div>
      </div>
    </>
  );
}
