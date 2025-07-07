import { Thread } from '@/services/thread';
import { create } from 'zustand';

interface ThreadState {
  thread?: Thread;

  setThread: (thread: Thread) => void;
}

const useThreadState = create<ThreadState>((set) => ({
  thread: undefined,
  setThread(thread) {
    set({ thread });
  },
}));

export default useThreadState;
