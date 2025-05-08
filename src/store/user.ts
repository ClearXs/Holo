import { create } from 'zustand';

type User = {
  username: string;
  password: string;
  email: string;
  name: string;
  phone: number;
  nickname: string;
  avatar: string;
  status: string;
  orgId: string;
  source: 'THIRD' | 'SELF-BUILT';
};

type State = {
  user: User | null;
};

type Action = {
  setUser: (user: User | null) => void;
  clearUser: () => void;
};

const useUserStore = create<State & Action>((set) => ({
  user: null,
  setUser: (user) => {
    set(() => ({ user }));
  },
  clearUser: () => {
    set(() => ({ user: null }));
  },
}));

export default useUserStore;
