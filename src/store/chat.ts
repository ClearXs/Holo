import { Chat } from '@/services/message';
import { create } from 'zustand';

interface ChatState {
  chats: Chat[];

  setChats: (chats: Chat[]) => void;
}

const useChatState = create<ChatState>((set) => ({
  chats: [],
  setChats(chats) {
    set({ chats });
  },
}));

export default useChatState;
