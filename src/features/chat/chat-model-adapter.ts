'use client';

import useLLMApi, {
  ChatOptions,
  ChatStoreOptions,
  ModelOptions,
} from '@/services/llm';
import {
  ChatModelAdapter,
  ChatModelRunOptions,
  ChatModelRunResult,
} from '@assistant-ui/react';
import { useMemo } from 'react';

const useChatModelAdapter = () => {
  const llmApi = useLLMApi();

  const ChatModelAdapter: ChatModelAdapter = useMemo(() => {
    return {
      run(
        options: ChatModelRunOptions
      ):
        | Promise<ChatModelRunResult>
        | AsyncGenerator<ChatModelRunResult, void> {
        const {
          messages,
          runConfig: { custom },
        } = options;

        const chatOptions: ChatOptions = {
          prompt: messages[0].content[0].text,
          model: custom.model as string,
          thread_key: custom.thread_key as string,
          store_options: custom.store_options as ChatStoreOptions,
          model_options: custom.model_options as ModelOptions,
        };
        return llmApi
          .chat(chatOptions)
          .then((res) => {
            if (res.code === 200) {
              return {
                content: [{ type: 'text', text: res.data }],
                status: { type: 'complete', reason: 'stop' },
              };
            } else {
              return {
                content: [{ type: 'text', text: res.msg }],
                status: { type: 'incomplete', reason: 'error', error: res.msg },
              };
            }
          })
          .catch((err) => {
            return {
              status: { type: 'incomplete', reason: 'error', error: err },
            };
          });
      },
    };
  }, []);

  return ChatModelAdapter;
};

export default useChatModelAdapter;
