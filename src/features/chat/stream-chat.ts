import { useMemo, useRef } from 'react';

type ChatEventLiteral =
  | 'progress'
  | 'start'
  | 'message'
  | 'token'
  | 'end'
  | 'error';

export type ChatOptions = {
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

export type ChatEvent = {
  content?: string;
  event: ChatEventLiteral;
  message?: string;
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

      return (async function* () {
        const url = `/backend/llm/stream?${params.toString()}`;

        if (eventSourceRef.current) {
          eventSourceRef.current.close();
        }

        const eventSource = new EventSource(url);
        eventSourceRef.current = eventSource;
        let responseText = '';

        const messagePromise = () =>
          new Promise<{
            data?: { content?: string };
            done: boolean;
            event: ChatEventLiteral;
          }>((resolve, reject) => {
            function messageHandler(event: Event) {
              try {
                const parsedData = JSON.parse((event as MessageEvent).data);
                const content = parsedData.message;
                resolve({ data: { content }, done: false, event: 'message' });
              } catch (e) {
                reject(e);
              }
            }

            function endHandler() {
              eventSource.removeEventListener('message', messageHandler);
              eventSource.removeEventListener('end', endHandler);
              eventSource.removeEventListener('error', errorHandler);
              eventSource.close();
              resolve({ done: true, event: 'end' });
            }

            function errorHandler(error: Event) {
              eventSource.removeEventListener('token', messageHandler);
              eventSource.removeEventListener('end', endHandler);
              eventSource.removeEventListener('error', errorHandler);
              eventSource.close();
              reject(error);
            }

            eventSource.addEventListener('start', () =>
              resolve({ done: false, event: 'start' })
            );
            eventSource.addEventListener('message', messageHandler);
            eventSource.addEventListener('end', endHandler);
            eventSource.addEventListener('error', errorHandler);

            eventSource.addEventListener('heartbeat', () => {});
          });

        while (true) {
          try {
            const result = await messagePromise();

            if (result.data) {
              responseText += result.data.content;
              yield {
                content: responseText,
                event: result.event,
                message: '',
              } as ChatEvent;
            }

            if (result.done) {
              yield {
                content: responseText,
                event: 'end',
                message: '',
              } as ChatEvent;
              break;
            }
          } catch (error) {
            yield {
              content: String(error),
              event: 'error',
              message: '',
            } as ChatEvent;
            break;
          }
        }
      })();
    };
  }, []);

  return run;
};

export default useStreamChat;
