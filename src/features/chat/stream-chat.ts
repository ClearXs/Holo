import { useMemo, useRef } from 'react';

type ChatOptions = {
  message: string;
  thread_key?: string;
  model?: string;
  store_options?: {
    token_limit: number;
  };
  model_options?: {
    temperature: number;
    max_tokens: number;
  };
};

type ChatEvent = {
  content: string;
  event: 'progress' | 'start' | 'message' | 'token' | 'end' | 'error';
  message: string;
};

const useStreamChat = () => {
  const eventSourceRef = useRef<EventSource | undefined>(undefined);

  const run = useMemo(() => {
    return (chatOptions: ChatOptions): AsyncGenerator<ChatEvent, void> => {
      const params = new URLSearchParams();
      params.append('message', chatOptions.message);

      if (chatOptions.model) {
        params.append('model', chatOptions.model);
      }

      if (chatOptions.thread_key) {
        params.append('thread_key', chatOptions.thread_key!);
      }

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

      return async function* () {
        const url = `/backend/llm/stream?${params.toString()}`;

        if (eventSourceRef.current) {
          eventSourceRef.current.close();
        }
        const eventSource = new EventSource(url);
        eventSourceRef.current = eventSource;
        let responseText = '';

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
      };
    };
  }, []);

  return run;
};

export default useStreamChat;
