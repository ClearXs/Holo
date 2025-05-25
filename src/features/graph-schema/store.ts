import { GraphSchema } from '@/services/graph-schema';
import {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
} from '@tanstack/react-table';
import { create } from 'zustand';

type SchemaDialogType =
  | 'create'
  | 'update'
  | 'delete'
  | 'import'
  | 'multi-delete';

type SchemaMode = 'table' | 'builder';

type State = {
  knowledgeId?: string;
  open: SchemaDialogType | null;
  mode: SchemaMode;
  currentRow?: GraphSchema;
  selectRows: GraphSchema[];
  loading: boolean;
  data: GraphSchema[];
  total: number;
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  pagination: PaginationState;
  // identity refresh
  refreshCount: number;
};

type Action = {
  setOpen: (str: SchemaDialogType | null) => void;
  setLoading: (loading: boolean) => void;
  setData: (data: GraphSchema[]) => void;
  setTotal: (total: number) => void;
  setSorting: OnChangeFn<SortingState>;
  setColumnFilters: OnChangeFn<ColumnFiltersState>;
  setPagination: OnChangeFn<PaginationState>;
  setCurrentRow: (row?: GraphSchema) => void;
  setSelectRows: (rows: GraphSchema[]) => void;
  setKnowledgeId: (id?: string) => void;
  setMode: (mode: SchemaMode) => void;
  refresh: () => void;
};

const useGraphSchemaStore = create<State & Action>((set) => ({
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
  mode: 'table',
  refreshCount: 0,
  setMode: (mode) => set({ mode }),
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

export default useGraphSchemaStore;
