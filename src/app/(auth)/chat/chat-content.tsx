import {
  ArrowDownToLine,
  BotMessageSquare,
  Undo2,
  UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ChatPreview from './chat-preview';
import './chat.scss';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import emitter from '@/lib/emitter';
import ChatThinking from './chat-thinking';
import ChatEmpty from './chat-empty';
import MessageControl from './message-control';
import { MarkText } from './mark-text';

export function scrollToBottom() {
  const md = document.querySelector('#chats-wrapper');
  if (md) {
    md.scroll(0, md.scrollHeight);
  }
}

export default function ChatContent() {
  const [isOnBottom, setIsOnBottom] = useState(true);
  const [chats, setChats] = useState<any[]>([]);

  function handleScroll() {
    const md = document.querySelector('#chats-wrapper');
    if (!md) return;
    setIsOnBottom(md.scrollHeight - md.scrollTop - md.clientHeight < 1);
  }

  useEffect(() => {
    const md = document.querySelector('#chats-wrapper');
    if (!md) return;
    md.addEventListener('scroll', handleScroll);
    setTimeout(() => scrollToBottom(), 1000);
    return () => md.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <div
      id='chats-wrapper'
      className='flex-1 relative overflow-y-auto overflow-x-hidden w-full flex flex-col items-end p-4 gap-6'
    >
      {chats.length ? (
        chats.map((chat) => {
          return <Message key={chat.id} chat={chat} />;
        })
      ) : (
        <ChatEmpty />
      )}
      {!isOnBottom && (
        <Button
          variant='outline'
          className='sticky bottom-0 size-8 right-0'
          onClick={scrollToBottom}
        >
          <ArrowDownToLine className='size-4' />
        </Button>
      )}
    </div>
  );
}

function MessageWrapper({
  chat,
  children,
}: {
  chat: any;
  children: React.ReactNode;
}) {
  const revertChat = () => {
    emitter.emit('revertChat', chat.content);
  };

  return (
    <div className='flex w-full lg:gap-4'>
      {chat.role === 'user' ? (
        <div className='relative'>
          <Avatar className='rounded size-6 items-center justify-center hidden lg:flex'>
            <UserRound />
          </Avatar>
          <Button
            onClick={revertChat}
            size='icon'
            className='absolute top-0 right-0 hidden group-hover:flex'
          >
            <Undo2 />
          </Button>
        </div>
      ) : (
        <div className='hidden lg:flex'>
          <BotMessageSquare />
        </div>
      )}
      <div className='text-sm leading-6 flex-1 break-words'>{children}</div>
    </div>
  );
}

function Message({ chat }) {
  const content = chat.content?.includes('thinking')
    ? chat.content.split('<thinking>')[2]
    : chat.content;

  return (
    <MessageWrapper chat={chat}>
      <ChatThinking chat={chat} />
      <ChatPreview text={content || ''} />
      <MessageControl chat={chat}>
        <MarkText chat={chat} />
      </MessageControl>
    </MessageWrapper>
  );
}
