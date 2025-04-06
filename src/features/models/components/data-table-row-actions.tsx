import { Row } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { useModels } from '../context/models-context';
import { IconListDetails } from '@tabler/icons-react';

interface DataTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function DataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const { setOpen, setCurrentRow } = useModels();
  return (
    <Button
      variant='ghost'
      className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
      onClick={() => {
        setCurrentRow(row.original);
        setOpen('details');
      }}
    >
      <IconListDetails className='h-4 w-4' />
      <span className='sr-only'>details</span>
    </Button>
  );
}
