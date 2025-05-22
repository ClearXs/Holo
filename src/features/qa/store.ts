import { QA } from '@/services/qa';
import {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
} from '@tanstack/react-table';
import { create } from 'zustand';

type QADialogType = 'create' | 'update' | 'delete' | 'import' | 'multi-delete';

type State = {
  knowledgeId?: string;
  open: QADialogType | null;
  currentRow?: QA;
  selectRows: QA[];
  loading: boolean;
  data: QA[];
  total: number;
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  pagination: PaginationState;
  refreshCount: number;
};

type Action = {
  setOpen: (str: QADialogType | null) => void;
  setLoading: (loading: boolean) => void;
  setData: (data: QA[]) => void;
  setTotal: (total: number) => void;
  setSorting: OnChangeFn<SortingState>;
  setColumnFilters: OnChangeFn<ColumnFiltersState>;
  setPagination: OnChangeFn<PaginationState>;
  setCurrentRow: (row?: QA) => void;
  setSelectRows: (rows: QA[]) => void;
  setKnowledgeId: (id?: string) => void;
  refresh: () => void;
};

const useQAStore = create<State & Action>((set) => ({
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
  setLoading: (loading) => set({ loading }),
  setTotal: (total) => set({ total }),
  setData: (data) => set({ data }),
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

export default useQAStore;
