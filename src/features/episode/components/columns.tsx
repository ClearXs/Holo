import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import dayjs from 'dayjs';
import { Episode } from '@/services/episode';
import { DataTableRowActions } from './data-table-row-actions';
import { Checkbox } from '@/components/ui/checkbox';

const useColumns = () => {
  const columns: ColumnDef<Episode>[] = [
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
      accessorKey: 'name',
      header: () => <span>name</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return <span className='truncate w-2'>{row.getValue('name')}</span>;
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
