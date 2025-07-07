'use client';

import ChatContent from './chat-content';
import { ChatHeader } from './chat-header';
import { ChatInput } from './chat-input';
import SideThread from './side-thread';

export default function Chat() {
  return (
    <div className='grid p-2 h-full overflow-hidden grid-cols-[220px_1fr] gap-2'>
      <SideThread />
      <div className='flex flex-col h-full max-h-full overflow-hidden bg-sidebar rounded-sm'>
        <ChatHeader />
        <ChatContent />
        <ChatInput />
      </div>
    </div>
  );
}
