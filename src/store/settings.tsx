import { create } from 'zustand';
import {
  IconBoxModel,
  IconDatabase,
  IconFilter,
  IconPalette,
  IconServer,
  IconTemplate,
  IconTool,
  IconUser,
} from '@tabler/icons-react';
import { Link1Icon } from '@radix-ui/react-icons';
import { SidebarNavProps } from '@/components/sidebar-nav';

type SettingKey =
  | 'profile'
  | 'account'
  | 'appearance'
  | 'server'
  | 'model'
  | 'database'
  | 'prompts'
  | 'mcp'
  | 'other';

const settingItems: SidebarNavProps['items'] = [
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
    key: 'model',
    title: 'Model',
    icon: <IconBoxModel size={18} />,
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

type State = {
  open: boolean;
  settingItems: SidebarNavProps['items'];
  selectKey: SettingKey;
};

type Action = {
  setOpen: (open: boolean) => void;
  setSelectKey: (key: SettingKey) => void;
  reset: () => void;
};

const useSettingsStore = create<State & Action>((set) => ({
  open: false,
  settingItems,
  selectKey: 'profile',
  setSelectKey: (key) => set({ selectKey: key }),
  reset: () => set({ selectKey: 'profile' }),
  setOpen(open) {
    set({ open });
  },
}));

export default useSettingsStore;
