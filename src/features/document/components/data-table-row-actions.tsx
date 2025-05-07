import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { Row } from '@tanstack/react-table';
import { IconExchange, IconSettings, IconTrash } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDocuments } from '../context/documents-context';
import useDocStore from '@/store/document';
import { usePathname, useRouter } from 'next/navigation';
import useKnowledgeStore from '@/store/knowledge';

interface DataTableRowActionsProps<TData> {
  row: Row<TData>;
}

export function DataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  return knowledge?.category === 'graph' ? (
    <GraphDataTableRowActions row={row} />
  ) : (
    <DefaultDataTableRowActions row={row} />
  );
}

function DefaultDataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const doc = row.original;

  const { setOpen, setCurrentRow } = useDocuments();
  const setDoc = useDocStore((state) => state.setDoc);
  const router = useRouter();
  const pathname = usePathname();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
        >
          <DotsHorizontalIcon className='h-4 w-4' />
          <span className='sr-only'>Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-[160px]'>
        <DropdownMenuItem
          className='cursor-pointer'
          onClick={() => {
            setDoc(doc);
            router.push(`${pathname}/chunk-setting`);
          }}
        >
          Chunk Setting
          <DropdownMenuShortcut>
            <IconSettings size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem
          className='cursor-pointer'
          onClick={() => {
            setCurrentRow(doc);
            setOpen('extract');
          }}
        >
          Process
          <DropdownMenuShortcut>
            <IconExchange size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className='cursor-pointer bg-red-50'
          onClick={() => {
            setCurrentRow(doc);
            setOpen('delete');
          }}
        >
          Delete
          <DropdownMenuShortcut>
            <IconTrash size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function GraphDataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const doc = row.original;

  const { setOpen, setCurrentRow } = useDocuments();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant='ghost'
          className='flex h-8 w-8 p-0 data-[state=open]:bg-muted'
        >
          <DotsHorizontalIcon className='h-4 w-4' />
          <span className='sr-only'>Open menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-[160px]'>
        <DropdownMenuItem className='cursor-pointer'>
          Process
          <DropdownMenuShortcut>
            <IconExchange size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className='cursor-pointer bg-red-50'
          onClick={() => {
            setCurrentRow(doc);
            setOpen('delete');
          }}
        >
          Delete
          <DropdownMenuShortcut>
            <IconTrash size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
