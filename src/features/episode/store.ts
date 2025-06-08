import { Episode, EpisodeParams } from '@/services/episode';
import {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
} from '@tanstack/react-table';
import { create } from 'zustand';

type EpisodeDialogType =
  | 'create'
  | 'creation'
  | 'update'
  | 'delete'
  | 'import'
  | 'multi-delete';

type State = {
  knowledgeId?: string;
  open: EpisodeDialogType | null;
  currentRow?: Episode;
  selectRows: Episode[];
  loading: boolean;
  data: Episode[];
  total: number;
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  pagination: PaginationState;
  refreshCount: number;
  creationMethod: EpisodeParams['method'];
};

type Action = {
  setOpen: (str: EpisodeDialogType | null) => void;
  setLoading: (loading: boolean) => void;
  setData: (data: Episode[]) => void;
  setTotal: (total: number) => void;
  setSorting: OnChangeFn<SortingState>;
  setColumnFilters: OnChangeFn<ColumnFiltersState>;
  setPagination: OnChangeFn<PaginationState>;
  setCurrentRow: (row?: Episode) => void;
  setSelectRows: (rows: Episode[]) => void;
  setKnowledgeId: (id?: string) => void;
  refresh: () => void;
  setCreationMethod: (method: EpisodeParams['method']) => void;
};

const useEpisodeStore = create<State & Action>((set) => ({
  loading: false,
  data: [],
  total: 0,
  sorting: [],
  filters: [],
  columnFilters: [],
  pagination: { pageIndex: 0, pageSize: 10 },
  open: null,
  currentRow: undefined,
  selectRows: [],
  knowledgeId: undefined,
  refreshCount: 0,
  creationMethod: 'text',
  setLoading: (loading) => set({ loading }),
  setTotal: (total) => set({ total }),
  setData: (data) => set({ data }),
  setCreationMethod: (method) => set({ creationMethod: method }),
  setSorting: (update) => set((state) => ({ sorting: update(state.sorting) })),
  setColumnFilters: (update) =>
    set((state) => ({ columnFilters: update(state.columnFilters) })),
  setPagination: (update) =>
    set((state) => ({ pagination: update(state.pagination) })),
  setOpen: (str) => set({ open: str }),
  setCurrentRow: (row) => set({ currentRow: row }),
  setSelectRows: (rows) => set({ selectRows: rows }),
  setKnowledgeId: (id) => set({ knowledgeId: id }),
  refresh: () => set((state) => ({ refreshCount: state.refreshCount + 1 })),
}));

export default useEpisodeStore;
