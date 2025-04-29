import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import dayjs from 'dayjs';
import { QA } from '@/services/qa';
import { DataTableRowActions } from './data-table-row-actions';

const useColumns = () => {
  const columns: ColumnDef<QA>[] = [
    {
      accessorKey: 'question',
      header: () => <span>question</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return <span className='truncate w-2'>{row.getValue('question')}</span>;
      },
    },
    {
      accessorKey: 'answer',
      header: () => <span>answer</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return row.getValue('answer');
      },
    },
    {
      accessorKey: 'source',
      header: () => <span>source</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return <span className='truncate w-2'>{row.getValue('source')}</span>;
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
