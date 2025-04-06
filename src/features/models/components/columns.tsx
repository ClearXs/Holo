import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import { DataTableRowActions } from './data-table-row-actions';
import { ModelInfo } from '@/services/llm';
import { Badge } from '@/components/ui/badge';
import dayjs from 'dayjs';
import useVendors from '../data/vendors';

const useColumns = () => {
  const vendors = useVendors();
  const columns: ColumnDef<ModelInfo>[] = [
    {
      accessorKey: 'slug',
      header: () => <span>slug</span>,
      cell: ({ row }) => {
        return row.getValue('slug') || 'Unknown';
      },
    },
    {
      accessorKey: 'author',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='vendor' />
      ),
      cell: ({ row }) => {
        const author = row.getValue('author');
        return (
          <div className='flex flex-row gap-2'>
            {vendors.map((vendor) => {
              if (vendor.name === author) {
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
      accessorKey: 'capability',
      header: () => <span>capability</span>,
      cell: ({ row }) => {
        const input_modalities = row.original.input_modalities;
        const output_modalities = row.original.output_modalities;
        return (
          <div className='grid grid-cols-2 gap-2'>
            <div className='flex gap-2'>
              <span className='text-muted-foreground row-span-2'>input:</span>
              {input_modalities.map((item) => (
                <span key={item} className='text-sm row-span-1'>
                  <Badge variant='outline' className='text-sm'>
                    {item}
                  </Badge>
                </span>
              ))}
            </div>
            <div className='flex flex-row gap-2'>
              <span className='text-muted-foreground'>output:</span>
              {output_modalities.map((item) => (
                <span key={item} className='text-sm'>
                  <Badge variant='outline' className='text-sm'>
                    {item}
                  </Badge>
                </span>
              ))}
            </div>
          </div>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: 'updated_at',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='UpdateAt' />
      ),
      cell: ({ row }) => {
        const timestamp: string = row.getValue('updated_at');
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
      id: 'actions',
      cell: ({ row }) => <DataTableRowActions row={row} />,
    },
  ];

  return columns;
};

export default useColumns;
