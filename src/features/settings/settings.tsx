'use client';

import SidebarNav from '@/components/sidebar-nav';
import SettingsProfile from '@/features/settings/profile';
import SettingsAccount from '@/features/settings/account';
import SettingsAppearance from '@/features/settings/appearance';
import SettingsServer from '@/features/settings/server';
import SettingsApiKey from '@/features/settings/api-key';
import SettingsDatabase from '@/features/settings/database';
import SettingsOther from '@/features/settings/other';
import SettingsPrompts from '@/features/settings/prompts';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Config } from '@/services/config';
import useSettingsStore from '@/store/settings';

export type SettingsProps = {
  config: Config;
  updateConfig: (config: Config) => void;
};

export default function Settings(props: SettingsProps) {
  const settingStore = useSettingsStore();

  return (
    <div className='flex flex-row space-y-2 overflow-hidden md:space-y-2 lg:flex-row lg:space-x-12 lg:space-y-0'>
      <aside className='top-0 lg:sticky lg:w-1/5'>
        <SidebarNav
          items={settingStore.settingItems}
          selectKey={settingStore.selectKey}
          onSelectKey={settingStore.setSelectKey}
        />
      </aside>
      <ScrollArea className='w-full h-full'>
        <div className='w-full h-full p-4'>
          {settingStore.selectKey === 'profile' && (
            <SettingsProfile {...props} />
          )}
          {settingStore.selectKey === 'account' && (
            <SettingsAccount {...props} />
          )}
          {settingStore.selectKey === 'appearance' && (
            <SettingsAppearance {...props} />
          )}
          {settingStore.selectKey === 'server' && <SettingsServer {...props} />}
          {settingStore.selectKey === 'ApiKey' && <SettingsApiKey />}
          {settingStore.selectKey === 'database' && (
            <SettingsDatabase {...props} />
          )}
          {settingStore.selectKey === 'prompts' && (
            <SettingsPrompts {...props} />
          )}
          {settingStore.selectKey === 'other' && <SettingsOther {...props} />}
        </div>
      </ScrollArea>
    </div>
  );
}
