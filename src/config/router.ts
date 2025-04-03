import { SidebarData } from '@/components/layout/types';
import { ChatBubbleIcon } from '@radix-ui/react-icons';
import {
  IconAi,
  IconBook,
  IconFile,
  IconHelp,
  IconRocket,
  IconSettings,
} from '@tabler/icons-react';
import { AudioWaveform, Command, GalleryVerticalEnd } from 'lucide-react';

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
          title: 'Knowledge',
          url: '/knowledge',
          icon: IconFile,
        },
        {
          title: 'Mcp',
          url: '/mcp',
          icon: IconRocket,
        },
      ],
    },
    {
      title: 'Other',
      items: [
        {
          title: 'Settings',
          url: '/settings',
          icon: IconSettings,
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
