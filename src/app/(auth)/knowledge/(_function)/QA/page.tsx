'use client';

import { Thread } from '@/components/assistant-ui/thread';
import { ThreadList } from '@/components/assistant-ui/thread-list';
import { AssistantRuntimeProvider } from '@assistant-ui/react';
import { useChatRuntime } from '@assistant-ui/react-ai-sdk';

export default function QAPage() {
  const runtime = useChatRuntime({
    api: '/api/chat',
  });
  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div className='grid p-4 h-full w-full grid-cols-[200px_1fr]'>
        <ThreadList />
        <Thread />
      </div>
    </AssistantRuntimeProvider>
  );
}
