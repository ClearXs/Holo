import { create } from 'zustand';

type State = {
  open: boolean;
};

type Action = {
  setOpen: (open: boolean) => void;
};

const useSettingsDialogStore = create<State & Action>((set) => ({
  open: false,
  setOpen(open) {
    set({ open });
  },
}));

export default useSettingsDialogStore;
