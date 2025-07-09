'use client';

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { Send, Square } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useTranslations } from 'next-intl';
import { TooltipButton } from '@/components/tooltip-button';
import { useLocalStorage } from 'react-use';
import emitter from '@/lib/emitter';
import useStreamChat from '@/features/chat/stream-chat';
import { Chat } from '@/services/message';
import useMessageState from '@/store/message';

export function ChatInput() {
  const [text, setText] = useState('');

  const messageState = useMessageState();

  // const { primaryModel } = useSettingStore();
  // const { currentTagId } = useTagStore();
  // const { insert, loading, setLoading, saveChat, chats, isPlaceholderEnabled } =
  //   useChatStore();
  // const { fetchMarks, marks, trashState } = useMarkStore();
  const [isComposing, setIsComposing] = useState(false);
  const [placeholder, setPlaceholder] = useState('');
  const t = useTranslations();
  const [inputType, setInputType] = useLocalStorage('chat-input-type', 'chat');
  const markGenRef = useRef<any>(null); // Fix markGenRef type
  // const { isLinkMark } = useChatStore();
  // const { isRagEnabled } = useVectorStore();
  const abortControllerRef = useRef<AbortController | null>(null);

  const streamChat = useStreamChat();

  // 终止对话功能
  function terminateChat() {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
  }

  // 对话
  async function handleSubmit() {
    if (text === '') return;
    setText('');

    // 重置 textarea 的高度为默认值
    const textarea = document.querySelector('textarea');
    if (textarea) {
      textarea.style.height = 'auto';
    }

    // prepare generate user message

    const useMessage: Chat = {
      id: '',
      content: {
        role: 'user',
        blocks: [{ type: 'block_type', text: text }],
      },
      format: 'aui/v0',
    };
    messageState.append(useMessage);

    // const generator = streamChat({ message: text });

    // for await (const r of generator) {
    //   if (abortSignal.aborted) {
    //     updateMessage({
    //       status: { type: 'incomplete', reason: 'cancelled' },
    //     });
    //     break;
    //   }

    //   updateMessage(r);
    // }
  }

  // 获取输入框占位符
  async function genInputPlaceholder() {}

  // 切换输入类型
  function inputTypeChangeHandler(value: string) {
    setInputType(value);
  }

  useEffect(() => {
    emitter.on('revertChat', (event: unknown) => {
      setText(event as string);
    });
    return () => {
      emitter.off('revertChat');
    };
  }, []);

  return (
    <footer className='relative flex flex-col border rounded-xl p-2 gap-2 mb-2 lg:w-[calc(100%-1rem)] w-full'>
      <div className='relative w-full flex items-start'>
        <Textarea
          className='flex-1 p-2 relative border-none text-xs placeholder:text-xs lg:placeholder:text-sm lg:text-sm focus-visible:ring-0 shadow-none min-h-[36px] max-h-[240px] resize-none overflow-y-auto'
          rows={1}
          // disabled={!primaryModel || loading}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const textarea = e.target;
            textarea.style.height = 'auto';
            const newHeight = Math.min(textarea.scrollHeight, 240);
            textarea.style.height = `${newHeight}px`;
          }}
          placeholder={placeholder}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !isComposing &&
              !e.shiftKey &&
              e.keyCode === 13
            ) {
              e.preventDefault();
              if (inputType === 'gen') {
                markGenRef.current?.openGen();
              } else if (inputType === 'chat') {
                handleSubmit();
              }
            }
            if (e.key === 'Tab') {
              e.preventDefault();
              setText(placeholder.replace('[Tab]', ''));
            }
          }}
          onCompositionStart={() => setIsComposing(true)}
          onCompositionEnd={() =>
            setTimeout(() => {
              setIsComposing(false);
            }, 0)
          }
        />
      </div>
      <div className='flex justify-between items-center w-full'>
        <div className='flex'></div>
        <div className='flex items-center justify-end gap-2 pr-1'>
          <Tabs value={inputType} onValueChange={inputTypeChangeHandler}>
            <TabsList className='grid w-full grid-cols-2'>
              <TabsTrigger value='gen'>
                {t('record.chat.input.organize')}
              </TabsTrigger>
              <TabsTrigger value='chat'>
                {t('record.chat.input.chat')}
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <TooltipButton
            variant={'default'}
            size='sm'
            icon={<Send className='size-4' />}
            tooltipText={t('record.chat.input.send')}
            onClick={handleSubmit}
          />
        </div>
      </div>
    </footer>
  );
}
