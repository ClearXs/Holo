import { Chat } from '@/services/message';
import { create } from 'zustand';

export type ChatMessage = Chat & {
  status: 'complete' | 'error' | 'wait' | 'incomplete';
  reason?: string;
};

interface MessageState {
  chats: ChatMessage[];
  setChats: (chats: ChatMessage[]) => void;
  append: (chat: ChatMessage) => void;
  update: (id: string, update: Partial<ChatMessage>) => void;
}

const useMessageState = create<MessageState>((set) => ({
  chats: [],
  setChats(chats) {
    set({ chats });
  },
  append(chat) {
    set((state) => {
      const newChats = [...state.chats];
      newChats.push(chat);
      return { chats: newChats };
    });
  },
  update(id, update) {
    set((state) => {
      const newChats = state.chats.map((chat) =>
        chat.id === id ? { ...chat, ...update } : chat
      );
      return { chats: newChats };
    });
  },
}));

export default useMessageState;
