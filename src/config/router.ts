import { SidebarData } from '@/components/layout/types';
import { Link1Icon } from '@radix-ui/react-icons';
import {
  IconAi,
  IconBulbFilled,
  IconFile,
  IconHelp,
  IconHome,
  IconMoneybag,
  IconMoodSmile,
  IconSearch,
  IconSettings,
} from '@tabler/icons-react';
import { AudioWaveform, Command, GalleryVerticalEnd } from 'lucide-react';
import { Anthropic } from 'developer-icons';

export const sidebarData: SidebarData = {
  teams: [
    {
      name: 'NEXA',
      logo: Command,
      plan: 'Personal Intelligence Hub',
    },
    {
      name: 'Acme Inc',
      logo: GalleryVerticalEnd,
      plan: 'Enterprise',
    },
    {
      name: 'Acme Corp.',
      logo: AudioWaveform,
      plan: 'Startup',
    },
  ],
  navGroups: [
    {
      title: 'General',
      items: [
        {
          id: 'home',
          title: 'Home',
          url: '/home',
          icon: IconHome,
        },
        {
          id: 'idea',
          title: 'Idea',
          url: '/idea',
          icon: IconBulbFilled,
        },
        {
          id: 'ask',
          title: 'Ask',
          url: '/ask',
          icon: IconMoodSmile,
        },
      ],
    },
    {
      title: 'Admin',
      items: [
        {
          id: 'agent',
          title: 'Agent',
          url: '/agent',
          icon: IconAi,
        },
        {
          id: 'retrieval',
          title: 'Retrieval',
          url: '/retrieval',
          icon: IconSearch,
        },
        {
          id: 'knowledge',
          title: 'Knowledge',
          url: '/knowledge',
          icon: IconFile,
        },
      ],
    },
    {
      title: 'Configuration',
      items: [
        {
          id: 'models',
          title: 'Models',
          url: '/models',
          icon: Anthropic,
        },
        {
          id: 'mcp',
          title: 'MCP',
          url: '/mcp',
          icon: Link1Icon,
        },
        {
          id: 'settings',
          title: 'Settings',
          url: '/settings',
          icon: IconSettings,
        },
        {
          id: 'cost',
          title: 'Cost',
          url: '/cost',
          icon: IconMoneybag,
        },
      ],
    },
    {
      title: 'Other',
      items: [
        {
          id: 'help-center',
          title: 'Help Center',
          url: '/help-center',
          icon: IconHelp,
        },
      ],
    },
  ],
};
