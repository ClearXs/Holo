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
  user: {
    name: 'satnaing',
    email: 'satnaingdev@gmail.com',
    avatar: '/avatars/shadcn.jpg',
  },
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
          title: 'Agent',
          url: '/agent',
          icon: ChatBubbleIcon,
        },
        {
          title: 'Retrieval',
          url: '/retrieval',
          icon: IconSearch,
        },
        {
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
          title: 'Models',
          url: '/models',
          icon: Anthropic,
        },
        {
          title: 'MCP',
          url: '/mcp',
          icon: Link1Icon,
        },
        {
          title: 'Settings',
          url: '/settings',
          icon: IconSettings,
        },
        {
          title: 'Cost',
          url: '/cost',
          icon: IconMoneybag,
        },
        {
          title: 'Help Center',
          url: '/help-center',
          icon: IconHelp,
        },
      ],
    },
  ],
};
