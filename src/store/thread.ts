import { Thread } from '@/services/thread';
import { uniqueId } from 'lodash';
import { create } from 'zustand';

interface ThreadState {
  threads: Thread[];
  currentThread?: Thread;
  setThreads: (threads: Thread[]) => void;
  setCurrentThread: (thread?: Thread) => void;
  newThread: () => void;
  setLatestIsCurrentThread: () => void;
}

const useThreadState = create<ThreadState>((set) => ({
  threads: [],
  currentThread: undefined,
  setCurrentThread(thread) {
    set({ currentThread: thread });
  },
  setThreads(threads) {
    set({ threads });
  },
  newThread() {
    set((state) => {
      const newThreads = [
        {
          id: uniqueId(),
          title: 'New Thread',
          thread_metadata: {},
        },
        ...state.threads,
      ];
      return { threads: newThreads };
    });
  },
  setLatestIsCurrentThread() {
    set((state) => {
      const threads = state.threads;
      const latest = threads.length > 0 ? threads[0] : undefined;
      return { currentThread: latest };
    });
  },
}));

export default useThreadState;
