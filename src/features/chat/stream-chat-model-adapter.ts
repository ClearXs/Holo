'use client';

import {
  ChatModelAdapter,
  ChatModelRunOptions,
  ChatModelRunResult,
} from '@assistant-ui/react';
import { useMemo, useRef } from 'react';
import { ChatOptions, ChatStoreOptions, ModelOptions } from '@/services/llm';

const useStreamChatModelAdapter = () => {
  const eventSourceRef = useRef<EventSource | undefined>(undefined);
  const ChatModelAdapter: ChatModelAdapter = useMemo(() => {
    return {
      run(
        options: ChatModelRunOptions
      ): AsyncGenerator<ChatModelRunResult, void, unknown> {
        const {
          messages,
          runConfig: { custom = {} },
        } = options;

        const userMessage = messages.filter(
          (message) => message.role === 'user'
        );
        const prompt =
          userMessage[userMessage.length - 1]?.content[0].text || '';

        const chatOptions: ChatOptions = {
          prompt: prompt,
          model: custom.model as string,
          thread_key: custom.thread_key as string,
          store_options: custom.store_options as ChatStoreOptions,
          model_options: custom.model_options as ModelOptions,
        };
        return (async function* () {
          try {
            const params = new URLSearchParams();
            params.append('prompt', chatOptions.prompt);
            params.append('model', chatOptions.model);
            params.append('thread_key', chatOptions.thread_key!);

            if (chatOptions.store_options?.token_limit) {
              params.append(
                'token_limit',
                chatOptions.store_options.token_limit.toString()
              );
            }
            if (chatOptions.model_options?.temperature) {
              params.append(
                'temperature',
                chatOptions.model_options.temperature.toString()
              );
            }
            if (chatOptions.model_options?.max_tokens) {
              params.append(
                'max_tokens',
                chatOptions.model_options.max_tokens.toString()
              );
            }

            const url = `/backend/llm/stream?${params.toString()}`;

            if (eventSourceRef.current) {
              eventSourceRef.current.close();
            }
            // 创建 SSE 连接
            const eventSource = new EventSource(url);
            eventSourceRef.current = eventSource;
            let responseText = '';

            // 设置事件处理
            const messagePromise = () =>
              new Promise<{ data?: any; done: boolean }>((resolve, reject) => {
                function tokenHandler(event: Event) {
                  try {
                    const parsedData = JSON.parse((event as MessageEvent).data);
                    const content = parsedData.content;
                    resolve({ data: { content }, done: false });
                  } catch (e) {
                    reject(e);
                  }
                }

                function endHandler() {
                  eventSource.removeEventListener('token', tokenHandler);
                  eventSource.removeEventListener('end', endHandler);
                  eventSource.removeEventListener('error', errorHandler);
                  eventSource.close();
                  resolve({ done: true });
                }

                function errorHandler(error: Event) {
                  eventSource.removeEventListener('token', tokenHandler);
                  eventSource.removeEventListener('end', endHandler);
                  eventSource.removeEventListener('error', errorHandler);
                  eventSource.close();
                  reject(error);
                }

                eventSource.addEventListener('token', tokenHandler);
                eventSource.addEventListener('end', endHandler);
                eventSource.addEventListener('error', errorHandler);

                eventSource.addEventListener('heartbeat', () => {});
              });

            while (true) {
              try {
                const result = await messagePromise();
                if (result.done) {
                  yield {
                    content: [{ type: 'text', text: responseText }],
                    status: { type: 'complete', reason: 'stop' },
                  };
                  break;
                }
                if (result.data) {
                  responseText += result.data.content;
                  yield {
                    content: [{ type: 'text', text: responseText }],
                    status: { type: 'running' },
                  };
                }
              } catch (error) {
                yield {
                  content: [{ type: 'text', text: 'unknown error' }],
                  status: {
                    type: 'incomplete',
                    reason: 'error',
                  },
                };
                break;
              }
            }
          } catch (error) {
            yield {
              content: [{ type: 'text', text: 'unknown error' }],
              status: {
                type: 'incomplete',
                reason: 'error',
              },
            };
          }
        })();
      },
    };
  }, []);

  return ChatModelAdapter;
};

export default useStreamChatModelAdapter;
