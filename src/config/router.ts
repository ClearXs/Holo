import { SidebarData } from '@/components/layout/types';
import {
  IconBook2,
  IconBulbFilled,
  IconFile,
  IconMoneybag,
  IconMoodSmile,
  IconSearch,
} from '@tabler/icons-react';
import { AudioWaveform, Command, GalleryVerticalEnd } from 'lucide-react';
import { Anthropic } from 'developer-icons';
import { MagicWandIcon } from '@radix-ui/react-icons';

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
      title: 'Apps',
      items: [
        {
          id: 'notebook',
          title: 'Notebook',
          url: '/',
          icon: IconBook2,
        },
        {
          id: 'idea',
          title: 'Idea',
          url: '/idea',
          icon: IconBulbFilled,
        },
        {
          id: 'creative',
          title: 'Creative',
          url: '/creative',
          icon: MagicWandIcon,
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
      title: 'Administration',
      items: [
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
          id: 'cost',
          title: 'Cost',
          url: '/cost',
          icon: IconMoneybag,
        },
      ],
    },
  ],
};
