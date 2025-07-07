'use client';

import { Button } from '@/components/ui/button';
import ChatContent from './chat-content';
import { ChatHeader } from './chat-header';
import { ChatInput } from './chat-input';
import { PlusIcon } from 'lucide-react';

export default function Chat() {
  return (
    <div className='grid p-2 h-full overflow-hidden grid-cols-[200px_1fr]'>
      <div className='bg-background overflow-auto'>
        <Button
          className='hover:bg-muted flex items-center justify-start gap-1 rounded-lg px-2.5 py-2 text-start'
          variant='ghost'
        >
          <PlusIcon />
          New Thread
        </Button>
      </div>
      <div className='flex flex-col h-full max-h-full overflow-hidden bg-sidebar rounded-sm'>
        <ChatHeader />
        <ChatContent />
        <ChatInput />
      </div>
    </div>
  );
}
