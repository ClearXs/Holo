import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import dayjs from 'dayjs';
import { Episode } from '@/services/episode';
import { DataTableRowActions } from './data-table-row-actions';
import { Checkbox } from '@/components/ui/checkbox';
import { statuses } from '@/features/document/data/data';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const useColumns = () => {
  const columns: ColumnDef<Episode & { msg: string }>[] = [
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
      accessorKey: 'status',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Status' />
      ),
      cell: ({ row }) => {
        const status = statuses.find(
          (status) => status.value === row.getValue('status')
        );

        if (!status) {
          return null;
        }

        if (status.value === 'error') {
          return (
            <div className='flex items-center'>
              {status.icon && (
                <Tooltip>
                  <TooltipTrigger>
                    <status.icon
                      className='mr-2 h-4 w-4'
                      color={status.color}
                    />
                  </TooltipTrigger>
                  <TooltipContent>{row.original.error_msg}</TooltipContent>
                </Tooltip>
              )}
              <span>{status.label}</span>
            </div>
          );
        }

        return (
          <div className='flex w-[100px] items-center'>
            {status.icon && (
              <status.icon className='mr-2 h-4 w-4' color={status.color} />
            )}
            <span>{status.label}</span>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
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
