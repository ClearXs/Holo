import { Row } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { IconKeyFilled, IconListDetails } from '@tabler/icons-react';
import { useVendors } from '../context/models-context';

interface DataTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function DataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const { setOpen, setCurrentRow } = useVendors();
  return (
    <Button
      variant='ghost'
      className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
      onClick={() => {
        setCurrentRow(row.original);
        setOpen('edit');
      }}
    >
      <IconKeyFilled className='h-4 w-4' />
      <span className='sr-only'>edit</span>
    </Button>
  );
}
