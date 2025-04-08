import { ColumnDef } from '@tanstack/react-table';
import { Vendor } from '@/services/llm';
import { DataTableRowActions } from './data-table-row-actions';

const useColumns = () => {
  const columns: ColumnDef<Vendor>[] = [
    {
      accessorKey: 'name',
      header: () => <span>name</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return (
          <div className='flex flex-row gap-1 items-center'>
            <div
              style={{
                backgroundImage: `url(${row.original.icon})`,
                backgroundSize: 'cover',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
              }}
              aria-label={`${row.original.icon} logo`}
            />
            <div className='block '>{row.getValue('name') || 'Unknown'}</div>
          </div>
        );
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
