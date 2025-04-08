import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import { DataTableRowActions } from './data-table-row-actions';
import { ModelInfo } from '@/services/llm';
import dayjs from 'dayjs';
import useVendors from '../data/vendors';
import { InfoIcon } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const useColumns = () => {
  const vendors = useVendors();
  const columns: ColumnDef<ModelInfo>[] = [
    {
      accessorKey: 'name',
      header: () => <span>name</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return (
          <div className='flex flex-row gap-1 items-center'>
            <div className='block '>{row.getValue('name') || 'Unknown'}</div>
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon size='18' />
              </TooltipTrigger>
              <TooltipContent>
                <p className='leading-7 [&:not(:first-child)]:mt-6'>
                  {row.original?.description}
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
    {
      accessorKey: 'author',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='vendor' />
      ),
      cell: ({ row }) => {
        const modelVendor = row.getValue('vendor');
        return (
          <div className='flex flex-row gap-2'>
            {vendors.map((vendor) => {
              if (vendor.name === modelVendor) {
                return (
                  <div key={vendor.name} className='flex flex-row gap-2'>
                    <vendor.icon className='h-4 w-4' />
                    <span>{vendor.name}</span>
                  </div>
                );
              }
            })}
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: 'created',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='created' />
      ),
      cell: ({ row }) => {
        const timestamp: string = row.getValue('created');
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
    {
      accessorKey: 'tags',
      header: () => <span>tags</span>,
      cell: ({ row }) => {
        return row.getValue('tags') || 'Unknown';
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
