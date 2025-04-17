import { Cost } from '@/services/cost';
import {
  ColumnFiltersState,
  OnChangeFn,
  PaginationState,
  SortingState,
} from '@tanstack/react-table';
import { create } from 'zustand';

type State = {
  loading: boolean;
  data: Cost[];
  total: number;
  sorting: SortingState;
  columnFilters: ColumnFiltersState;
  pagination: PaginationState;
};

type Action = {
  setLoading: (loading: boolean) => void;
  setData: (data: Cost[]) => void;
  setTotal: (total: number) => void;
  setSorting: OnChangeFn<SortingState>;
  setColumnFilters: OnChangeFn<ColumnFiltersState>;
  setPagination: OnChangeFn<PaginationState>;
};

const useCostStore = create<State & Action>((set) => ({
  loading: false,
  data: [],
  total: 0,
  sorting: [],
  filters: [],
  columnFilters: [],
  pagination: { pageIndex: 0, pageSize: 10 },
  setLoading: (loading) => set({ loading }),
  setTotal: (total) => set({ total }),
  setData: (data) => set({ data }),
  setSorting: (update) => set((state) => ({ sorting: update(state.sorting) })),
  setColumnFilters: (update) =>
    set((state) => ({ columnFilters: update(state.columnFilters) })),
  setPagination: (update) =>
    set((state) => ({ pagination: update(state.pagination) })),
}));

export default useCostStore;
