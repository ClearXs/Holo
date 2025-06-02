import { useRef } from 'react';

type Event =
  | 'progress'
  | 'start'
  | 'message'
  | 'token'
  | 'end'
  | 'error'
  | 'done'
  | string;

export type GenEvent = {
  content: string;
  event: Event;
  message: string;
};

type Handler = (event: GenEvent) => GenResult;

type ProgressHandler = Handler;
type StartHandler = Handler;
type MessageHandler = Handler;
type TokenHandler = Handler;
type EndHandler = Handler;
type ErrorHandler = Handler;
type DoneHandler = Handler;

type Handlers = {
  processHandler?: ProgressHandler;
  startHandler?: StartHandler;
  messageHandler?: MessageHandler;
  tokenHandler?: TokenHandler;
  endHandler?: EndHandler;
  errorHandler?: ErrorHandler;
  doneHandler?: DoneHandler;
};

type GenResult = {
  source: GenEvent;
  data: Record<string, object>;
};

const AssemblyHandler: Handler = (event) => {
  return { source: event, data: {} };
};

const useSSE = (url: string) => {
  const eventSourceRef = useRef<EventSource | undefined>(undefined);

  const run = ({
    processHandler = AssemblyHandler,
    startHandler = AssemblyHandler,
    messageHandler = AssemblyHandler,
    tokenHandler = AssemblyHandler,
    endHandler = AssemblyHandler,
    errorHandler = AssemblyHandler,
    doneHandler = AssemblyHandler,
  }: Handlers): AsyncGenerator<GenResult, void, unknown> => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    return (async function* () {
      const messagePromise = () =>
        new Promise<GenResult>((resolve, reject) => {
          const doProcessHandle = (event: MessageEvent) => {
            doHandle(event, processHandler);
          };
          const doStartHandle = (event: MessageEvent) => {
            doHandle(event, startHandler);
          };

          const doMessageHandle = (event: MessageEvent) => {
            doHandle(event, messageHandler);
          };

          const doTokenHandle = (event: MessageEvent) => {
            doHandle(event, tokenHandler);
          };

          const doEndHandle = (event: MessageEvent) => {
            doHandle(event, endHandler);
          };

          const doErrorHandle = (event: MessageEvent) => {
            clear();
          };

          const doDoneHandle = (event: MessageEvent) => {
            doHandle(event, doneHandler);
          };

          const doHandle = (event: MessageEvent, handler: Handler) => {
            try {
              const parsedData = JSON.parse((event as MessageEvent).data);
              const content = parsedData.content;
              const result = (handler ?? AssemblyHandler)(content);
              resolve(result);
            } catch (e) {
              reject(e);
            }
          };

          const clear = () => {
            eventSource.removeEventListener('message', doMessageHandle);
            eventSource.removeEventListener('token', doTokenHandle);
            eventSource.removeEventListener('end', doEndHandle);
            eventSource.removeEventListener('error', doErrorHandle);
            eventSource.removeEventListener('done', doDoneHandle);
          };

          eventSource.addEventListener('token', doTokenHandle);
          eventSource.addEventListener('start', doStartHandle);
          eventSource.addEventListener('process', doProcessHandle);
          eventSource.addEventListener('message', doMessageHandle);
          eventSource.addEventListener('token', doTokenHandle);
          eventSource.addEventListener('end', doEndHandle);
          eventSource.addEventListener('error', doErrorHandle);
          eventSource.addEventListener('done', doDoneHandle);
          eventSource.addEventListener('heartbeat', () => {});
        });

      while (true) {
        try {
          const result = await messagePromise();
          yield result;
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
    })();
  };

  return { run };
};

export default useSSE;
