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
import SettingsServer from '@/features/settings/server';
import SettingsApiKey from '@/features/settings/api-key';
import SettingsDatabase from '@/features/settings/database';
import SettingsOther from '@/features/settings/other';
import SettingsPrompts from '@/features/settings/prompts';
import { Link1Icon } from '@radix-ui/react-icons';
import { ScrollArea } from '@/components/ui/scroll-area';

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

  return (
    <div className='flex flex-row space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-x-12 lg:space-y-0'>
      <aside className='top-0 lg:sticky lg:w-1/5'>
        <SidebarNav
          items={sidebarNavItems}
          selectKey={selectKey}
          onSelectKey={setSelectKey}
        />
      </aside>
      <ScrollArea className='w-full h-full'>
        <div className='w-full h-full p-4'>
          {selectKey === 'profile' && <SettingsProfile />}
          {selectKey === 'account' && <SettingsAccount />}
          {selectKey === 'appearance' && <SettingsAppearance />}
          {selectKey === 'server' && <SettingsServer />}
          {selectKey === 'ApiKey' && <SettingsApiKey />}
          {selectKey === 'database' && <SettingsDatabase />}
          {selectKey === 'prompts' && <SettingsPrompts />}
          {selectKey === 'other' && <SettingsOther />}
        </div>
      </ScrollArea>
    </div>
  );
}
