import { ColumnDef } from '@tanstack/react-table';
import { statuses } from '../data/data';
import { DataTableColumnHeader } from './data-table-column-header';
import { DataTableRowActions } from './data-table-row-actions';
import { Doc } from '@/services/doc';
import { usePathname, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import useDocStore from '@/store/document';
import dayjs from 'dayjs';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

const useColumns = () => {
  const router = useRouter();
  const pathname = usePathname();
  const setDoc = useDocStore((state) => state.setDoc);
  const columns: ColumnDef<Doc>[] = [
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
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='Name' />
      ),
      cell: ({ row }) => {
        return (
          <div
            className='flex space-x-2'
            onClick={(e) => {
              e.stopPropagation();
              router.push(`${pathname}/chunk`);
              setDoc(row.original);
            }}
          >
            <Button variant='link'>
              <span className='max-w-32 truncate font-medium sm:max-w-72 md:max-w-[31rem] hover:text-sky-100'>
                {row.getValue('name')}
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

        if (status.value === 'error') {
          return (
            <div className='flex items-center'>
              {status.icon && (
                <Tooltip>
                  <TooltipTrigger>
                    <status.icon
                      className='mr-2 h-4 w-4'
                      color='hsl(var(--destructive))'
                    />
                  </TooltipTrigger>
                  <TooltipContent>{row.original.error_msg}</TooltipContent>
                </Tooltip>
              )}
              <span style={{ color: '[hsl(var(--destructive))]' }}>
                {status.label}
              </span>
            </div>
          );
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
        return dayjs(row.getValue('create_at')).format('YYYY-MM-DD HH:mm:ss');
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
