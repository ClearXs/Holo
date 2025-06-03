import { useRef } from 'react';

type Event =
  | 'progress'
  | 'start'
  | 'message'
  | 'token'
  | 'end'
  | 'error'
  | 'done';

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

const useSSE = () => {
  const eventSourceRef = useRef<EventSource | undefined>(undefined);
  const run = (
    url: string,
    {
      processHandler,
      startHandler,
      messageHandler,
      tokenHandler,
      endHandler,
      errorHandler,
      doneHandler,
    }: Handlers = {
      processHandler: AssemblyHandler,
      startHandler: AssemblyHandler,
      messageHandler: AssemblyHandler,
      tokenHandler: AssemblyHandler,
      endHandler: AssemblyHandler,
      errorHandler: AssemblyHandler,
      doneHandler: AssemblyHandler,
    }
  ): AsyncGenerator<GenResult, void, unknown> => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;
    return (async function* () {
      const messagePromise = () =>
        new Promise<GenResult>((resolve, reject) => {
          const doProcessHandle = (event: MessageEvent) => {
            if (processHandler) {
              doHandle(event, processHandler);
            }
          };
          const doStartHandle = (event: MessageEvent) => {
            if (startHandler) {
              doHandle(event, startHandler);
            }
          };

          const doMessageHandle = (event: MessageEvent) => {
            if (messageHandler) {
              doHandle(event, messageHandler);
            }
          };

          const doTokenHandle = (event: MessageEvent) => {
            if (tokenHandler) {
              doHandle(event, tokenHandler);
            }
          };

          const doEndHandle = (event: MessageEvent) => {
            if (endHandler) {
              doHandle(event, endHandler);
            }
          };

          const doErrorHandle = (event: MessageEvent) => {
            if (errorHandler) {
              doHandle(event, errorHandler);
            }
            clear();
          };

          const doDoneHandle = (event: MessageEvent) => {
            if (doneHandler) {
              doHandle(event, doneHandler);
            }
            clear();
          };

          const doHandle = (event: MessageEvent, handler: Handler) => {
            try {
              const parsedData = JSON.parse((event as MessageEvent).data);
              const result = (handler ?? AssemblyHandler)(parsedData);
              resolve(result);
            } catch (e) {
              reject(e);
            }
          };

          const clear = () => {
            if (eventSourceRef.current === undefined) {
              return;
            }
            eventSource.removeEventListener('message', doMessageHandle);
            eventSource.removeEventListener('token', doTokenHandle);
            eventSource.removeEventListener('end', doEndHandle);
            eventSource.removeEventListener('error', doErrorHandle);
            eventSource.removeEventListener('done', doDoneHandle);
            eventSource.removeEventListener('start', doStartHandle);
            eventSource.removeEventListener('process', doProcessHandle);
            eventSource.close();
            eventSourceRef.current = undefined;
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
            source: { content: '', event: 'error', message: String(error) },
            data: {},
          };
        }
      }
    })();
  };

  return { run };
};

export default useSSE;
