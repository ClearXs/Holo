import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import dayjs from 'dayjs';
import { GraphSchema } from '@/services/graph-schema';
import { DataTableRowActions } from './data-table-row-actions';
import { Checkbox } from '@/components/ui/checkbox';
import { parseJsonToTitle } from '../json-schema';

const useColumns = () => {
  const columns: ColumnDef<GraphSchema>[] = [
    {
      id: 'select',
      header: ({ table }) => (
        <Checkbox
          checked={
            table.getIsAllPageRowsSelected() ||
            (table.getIsSomePageRowsSelected() && 'indeterminate')
          }
          onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
          aria-label='Select all'
          className='translate-y-[2px]'
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          checked={row.getIsSelected()}
          onCheckedChange={(value) => row.toggleSelected(!!value)}
          aria-label='Select row'
          className='translate-y-[2px]'
        />
      ),
      enableSorting: false,
      enableHiding: false,
    },
    {
      accessorKey: 'schema_title',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='schema_title' />
      ),
      cell: ({ row }) => {
        const graph_schema = row.original.graph_schema;
        return graph_schema && parseJsonToTitle(graph_schema);
      },
    },
    {
      accessorKey: 'create_at',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='create_at' />
      ),
      cell: ({ row }) => {
        const timestamp: string = row.getValue('create_at');
        if (timestamp) {
          try {
            // 处理 ISO 8601 格式的时间字符串
            const date = new Date(timestamp);
            return dayjs(date.getTime()).format('YYYY-MM-DD HH:mm:ss');
          } catch (e) {
            console.error('Date parsing error:', e);
            return String(timestamp);
          }
        } else {
          return timestamp;
        }
      },
    },
    {
      id: 'actions',
      cell: ({ row }) => <DataTableRowActions row={row} />,
    },
  ];

  return columns;
};

export default useColumns;
