import { Chat } from '@/services/message';
import { create } from 'zustand';

interface MessageState {
  chats: Chat[];
  setChats: (chats: Chat[]) => void;
  append: (chat: Chat) => void;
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
}));

export default useMessageState;
