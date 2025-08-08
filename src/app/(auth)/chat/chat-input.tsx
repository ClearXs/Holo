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
import useStreamChat, { ChatEvent } from '@/features/chat/stream-chat';
import useMessageState, { ChatMessage } from '@/store/message';
import { uniqueId } from 'lodash';
import { sleep } from '@/util/concurrency';
import useThreadState from '@/store/thread';
import * as chatUtils from '@/util/chat-utils';
import useThreadApi from '@/services/thread';

export function ChatInput() {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const messageState = useMessageState();
  const threadState = useThreadState();
  const threadApi = useThreadApi();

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

  async function handleSubmit() {
    if (text === '') return;
    setText('');

    const textarea = document.querySelector('textarea');
    if (textarea) {
      textarea.style.height = 'auto';
    }

    // prepare generate user message
    const userMessageId = uniqueId();
    const useMessage = chatUtils.newChatMessage('user', text, userMessageId);

    // append assistant message
    const assistantMessageId = uniqueId();
    const assistantMessage = chatUtils.newChatMessage(
      'assistant',
      '',
      assistantMessageId,
      'wait'
    );
    messageState.append([useMessage, assistantMessage]);

    setLoading(true);

    if (threadState.currentThread === undefined) {
      threadState.newThread();
      // threadState.setLatestIsCurrentThread();
    }

    await sleep(100);

    try {
      const generator = streamChat({
        message: text,
        thread_key: threadState.currentThread?.id,
      });

      await handleGen(assistantMessage, generator);
    } catch (error) {
      messageState.update(assistantMessageId, {
        content: {
          ...assistantMessage.content,
          blocks: [{ type: 'block_type', text: '' }],
        },
        status: 'error',
        reason: String(error),
      });
    } finally {
      setLoading(false);
      abortControllerRef.current = null;
    }
  }

  const handleGen = React.useMemo(() => {
    return async (
      assistantMessage: ChatMessage,
      gen: AsyncGenerator<ChatEvent, void>
    ) => {
      const assistantMessageId = assistantMessage.id;
      let genContent = '';

      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      for await (const r of gen) {
        if (signal.aborted) {
          messageState.update(assistantMessageId, {
            content: {
              ...assistantMessage.content,
              blocks: [{ type: 'block_type', text: genContent }],
            },
            status: 'incomplete',
            reason: 'Aborted by user',
          });
          break;
        }

        if (r.event === 'start') {
          threadApi
            .list()
            .then((res) => {
              if (res.code === 200) {
                threadState.threads = res.data;
              }
            })
            .catch(console.error);
        }

        if (r.event === 'message') {
          genContent = r.content || '';
          messageState.update(assistantMessageId, {
            content: {
              ...assistantMessage.content,
              blocks: [{ type: 'block_type', text: genContent }],
            },
            status: 'incomplete',
          });
        } else if (r.event === 'error') {
          messageState.update(
            assistantMessageId,
            {
              content: {
                ...assistantMessage.content,
                blocks: [{ type: 'block_type', text: genContent }],
              },
              status: 'error',
              reason: r.message,
            },
            true
          );
          break;
        } else if (r.event === 'end') {
          messageState.update(
            assistantMessageId,
            {
              content: {
                ...assistantMessage.content,
                blocks: [{ type: 'block_type', text: genContent }],
              },
              status: 'complete',
            },
            true
          );
          break;
        }
      }
    };
  }, []);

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
          disabled={loading}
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
              <TabsTrigger value='gen'>{t('chat.input.organize')}</TabsTrigger>
              <TabsTrigger value='chat'>{t('chat.input.chat')}</TabsTrigger>
            </TabsList>
          </Tabs>
          {loading ? (
            <TooltipButton
              variant={'ghost'}
              size='sm'
              icon={<Square className='text-destructive' />}
              tooltipText={t('chat.input.terminate')}
              onClick={terminateChat}
            />
          ) : (
            <TooltipButton
              variant={'default'}
              size='sm'
              icon={<Send className='size-4' />}
              tooltipText={t('chat.input.send')}
              onClick={handleSubmit}
            />
          )}
        </div>
      </div>
    </footer>
  );
}
