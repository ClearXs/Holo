import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import dayjs from 'dayjs';
import { Cost } from '@/services/cost';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { IconDetails } from '@tabler/icons-react';

const useColumns = () => {
  const columns: ColumnDef<Cost>[] = [
    {
      accessorKey: 'id',
      header: () => <span>id</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return row.getValue('id');
      },
    },
    {
      accessorKey: 'event_type',
      header: () => <span>event_type</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return row.getValue('event_type');
      },
    },
    {
      accessorKey: 'payload',
      header: () => <span>payload</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return (
          <Tooltip>
            <TooltipTrigger>
              <IconDetails />
            </TooltipTrigger>
            <TooltipContent className='max-w-[400px] max-h-[300px] overflow-auto'>
              <pre className='text-xs'>
                {JSON.stringify(row.getValue('payload'), null, 2)}
              </pre>
            </TooltipContent>
          </Tooltip>
        );
        return row.getValue('event_type');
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
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
  ];

  return columns;
};

export default useColumns;
