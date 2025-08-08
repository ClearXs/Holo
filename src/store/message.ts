import { Chat } from '@/services/message';
import { isArray, throttle } from 'lodash';
import { create } from 'zustand';

export type ChatMessage = Chat & {
  status: 'complete' | 'error' | 'wait' | 'incomplete';
  reason?: string;
};

interface MessageState {
  chats: ChatMessage[];
  setChats: (chats: ChatMessage[]) => void;
  append: (chat: ChatMessage | ChatMessage[]) => void;
  update: (
    id: string,
    update: Partial<ChatMessage>,
    immediate?: boolean
  ) => void;
}

const useMessageState = create<MessageState>((set) => {
  const performUpdate = (id: string, update: Partial<ChatMessage>) => {
    set((state) => {
      const newChats = state.chats.map((chat) =>
        chat.id === id ? { ...chat, ...update } : chat
      );
      return { chats: newChats };
    });
  };

  const throttledUpdates = new Map<string, ReturnType<typeof throttle>>();

  const getThrottledUpdate = (id: string) => {
    if (!throttledUpdates.has(id)) {
      throttledUpdates.set(
        id,
        throttle(
          (update: Partial<ChatMessage>) => {
            performUpdate(id, update);
          },
          30,
          {
            leading: true,
            trailing: true,
          }
        )
      );
    }
    return throttledUpdates.get(id)!;
  };

  return {
    chats: [],
    setChats(chats) {
      set({ chats });
    },
    append(chat) {
      set((state) => {
        const newChats = [...state.chats];
        if (isArray(chat)) {
          newChats.push(...chat);
        } else {
          newChats.push(chat);
        }
        return { chats: newChats };
      });
    },
    update(id, update, immediate = false) {
      if (immediate) {
        const throttledFn = throttledUpdates.get(id);
        if (throttledFn) {
          throttledFn.cancel();
        }
        performUpdate(id, update);
      } else {
        const throttledFn = getThrottledUpdate(id);
        throttledFn(update);
      }
    },
  };
});

export default useMessageState;
