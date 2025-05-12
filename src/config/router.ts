import { SidebarData } from '@/components/layout/types';
import { ChatBubbleIcon, Link1Icon } from '@radix-ui/react-icons';
import {
  IconFile,
  IconHelp,
  IconMoneybag,
  IconSearch,
  IconSettings,
} from '@tabler/icons-react';
import { AudioWaveform, Command, GalleryVerticalEnd } from 'lucide-react';
import { Anthropic } from 'developer-icons';

export const sidebarData: SidebarData = {
  teams: [
    {
      name: 'Holo',
      logo: Command,
      plan: 'AI + RAG',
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
          id: 'agent',
          title: 'Agent',
          url: '/agent',
          icon: ChatBubbleIcon,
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
      title: 'Other',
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
