import { create } from 'zustand';

const PERMANENT_FIRST_TAB = 'home';

const HOME_TAB: TabItem = {
  id: PERMANENT_FIRST_TAB,
  path: '/home',
  title: 'Home',
};

export type TabItem = {
  id: string;
  title: string;
  path: string;
};

type State = {
  tabs: TabItem[];
  selectTab?: TabItem['id'];
};

type Action = {
  setTabs: (tabs: TabItem[]) => void;
  setSelectTab: (id: TabItem['id']) => void;
  appendTab: (tab: TabItem) => void;
  reduceTab: (id: TabItem['id']) => void;
  reduceAll: () => void;
  reduceStartAt: (id: TabItem['id']) => void;
  reduceOthers: (id: TabItem['id']) => void;
};

const useTabStore = create<State & Action>((set) => ({
  tabs: [HOME_TAB],
  selectTab: 'home',
  setTabs: (tabs) => {
    set({ tabs });
  },
  setSelectTab: (id) => set({ selectTab: id }),
  appendTab: (tab) =>
    set((state) => {
      return { tabs: inspect([...state.tabs, tab]), selectTab: tab.id };
    }),
  reduceTab: (id) =>
    set((state) => {
      const newTabs = state.tabs.filter((t) => t.id !== id);
      return { tabs: inspect(newTabs) };
    }),
  reduceAll: () => set({ tabs: [HOME_TAB] }),
  reduceStartAt: (id) =>
    set((state) => {
      const index = state.tabs.findIndex((tab) => tab.id === id);
      if (index > 0) {
        const newTabs = state.tabs.slice(index);
        return { tabs: inspect(newTabs) };
      }
      return { tabs: inspect(state.tabs) };
    }),
  reduceOthers: (id) =>
    set((state) => {
      const newTabs = state.tabs.filter((t) => t.id !== id);
      return { tabs: inspect(newTabs) };
    }),
}));

// check first element whether it is home tab
const inspect = (tabs: TabItem[]) => {
  if (tabs && tabs.length === 0) {
    return [HOME_TAB];
  }
  return tabs;
};

export default useTabStore;
