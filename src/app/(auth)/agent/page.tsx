'use client';

import { Thread } from '@/components/assistant-ui/thread';
import { ThreadList } from '@/components/assistant-ui/thread-list';
import { MultiSelect } from '@/components/multi-select';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useSidebar } from '@/components/ui/sidebar';
import ModelsCommand from '@/features/models/components/model-command';
import { toast } from '@/hooks/use-toast';
import useKnowledgeApi, { Knowledge } from '@/services/knowledge';
import {
  AssistantCloud,
  AssistantRuntimeProvider,
  CompositeAttachmentAdapter,
  SimpleImageAttachmentAdapter,
  SimpleTextAttachmentAdapter,
  useComposerRuntime,
  useLocalRuntime,
  useThreadListItem,
  WebSpeechSynthesisAdapter,
} from '@assistant-ui/react';
import { ChevronDown, Sliders } from 'lucide-react';
import { useEffect, useState } from 'react';
import useChatOptionsStore from './chat-options-store';
import { ScrollArea } from '@/components/ui/scroll-area';
import ChatOptionsForm from './chat-options-form';
import useStreamChatModelAdapter from '@/features/chat/stream-chat-model-adapter';

export default function Agent() {
  const StreamChatModelAdapter = useStreamChatModelAdapter();
  const runtime = useLocalRuntime(StreamChatModelAdapter, {
    cloud: new AssistantCloud({
      baseUrl: 'http://192.168.1.24:3000/backend',
      authToken: () =>
        new Promise((resolve) =>
          resolve(
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJleHAiOjI1MzM4MDEzNDIyMjMyM30.y_A-QbJ-7XAIBbGzWoK2WVkolhgaHWseUxZIIw07y4c'
          )
        ),
    }),
    adapters: {
      attachments: new CompositeAttachmentAdapter([
        new SimpleImageAttachmentAdapter(),
        new SimpleTextAttachmentAdapter(),
      ]),
      speech: new WebSpeechSynthesisAdapter(),
    },
  });

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <ThreadAgent />
    </AssistantRuntimeProvider>
  );
}

const ThreadAgent = () => {
  const { state, toggleSidebar } = useSidebar();
  const [model, setModel] = useState<string | undefined>('gpt-4o');
  const [chatModelPopoverOpen, setChatModelPopoverOpen] =
    useState<boolean>(false);
  const knowledgeApi = useKnowledgeApi();
  const [knowledgeList, setKnowledgeList] = useState<Knowledge[]>([]);
  const [selectKnowledges, setSelectKnowledges] = useState<string[]>([]);

  const options = useChatOptionsStore((state) => state.options);
  const composerRuntime = useComposerRuntime();
  const threadListItem = useThreadListItem();

  useEffect(() => {
    knowledgeApi.list().then((res) => {
      if (res.code === 200) {
        setKnowledgeList(res.data);
        if (res.data.length > 0) {
          setSelectKnowledges(res.data.map((k) => k.id));
        }
      } else {
        toast({
          title: 'Error loading knowledge bases',
          description: res.msg,
        });
      }
    });
  }, []);

  useEffect(() => {
    if (state === 'expanded') {
      toggleSidebar();
    }
  }, []);

  useEffect(() => {
    composerRuntime.setRunConfig({
      custom: {
        model: model,
        thread_key: threadListItem.id,
        knowledge_ids: selectKnowledges,
        store_options: { token_limit: options.token_limit },
        model_options: {
          temperature: options.temperature,
          max_tokens: options.max_tokens,
        },
      },
    });
  }, [model, selectKnowledges, options, threadListItem.id]);

  return (
    <div className='grid p-4 h-full overflow-hidden grid-cols-[200px_1fr]'>
      <div className='bg-background p-2 border-solid border overflow-auto'>
        <ThreadList />
      </div>
      <div className='flex flex-col h-full max-h-full overflow-hidden'>
        <div className='flex flex-row items-center gap-2 p-2 border border-l-0 flex-shrink-0'>
          <Popover
            open={chatModelPopoverOpen}
            onOpenChange={setChatModelPopoverOpen}
          >
            <PopoverTrigger asChild>
              <Button
                variant='outline'
                role='combobox'
                className='w-64 justify-between truncate'
              >
                {<span className='truncate'>{model || 'Select model...'}</span>}
                <ChevronDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
              </Button>
            </PopoverTrigger>
            <PopoverContent>
              <ModelsCommand
                value={model}
                onSelect={(v) => {
                  setChatModelPopoverOpen(false);
                  setModel(v);
                }}
              />
            </PopoverContent>
          </Popover>
          <MultiSelect
            className='w-64'
            options={knowledgeList.map((knowledge) => {
              return {
                value: knowledge.id,
                label: knowledge.name,
              };
            })}
            onValueChange={(values) => {
              setSelectKnowledges(values);
            }}
            value={selectKnowledges}
            placeholder='Select Knowledge'
            animation={2}
          />

          <div className='ml-auto'>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant='outline' size='icon'>
                  <Sliders className='h-4 w-4' />
                </Button>
              </PopoverTrigger>
              <PopoverContent className='w-80' align='end'>
                <ScrollArea className='-mx-1 p-4 faded-bottom scroll-smooth h-[28rem]'>
                  <ChatOptionsForm />
                </ScrollArea>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <Thread />
      </div>
    </div>
  );
};
