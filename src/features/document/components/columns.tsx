import { ColumnDef } from '@tanstack/react-table';
import { statuses } from '../data/data';
import { DataTableColumnHeader } from './data-table-column-header';
import { DataTableRowActions } from './data-table-row-actions';
import { Doc } from '@/services/doc';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';

const useColumns = () => {
  const pathname = usePathname();
  const columns: ColumnDef<Doc>[] = [
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Name' />
      ),
      cell: ({ row }) => {
        return (
          <div className='flex space-x-2'>
            <Button variant='link'>
              <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem] hover:text-sky-100'>
                <Link href={`${pathname}/${row.getValue('id')}`}>
                  {row.getValue('name')}
                </Link>
              </span>
            </Button>
          </div>
        );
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

        return (
          <div className='flex w-[100px] items-center'>
            {status.icon && (
              <status.icon className='mr-2 h-4 w-4 text-muted-foreground' />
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
        <DataTableColumnHeader column={column} title='CreateAt' />
      ),
      cell: ({ row }) => {
        return new Date(row.getValue('create_at')).toLocaleDateString();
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
