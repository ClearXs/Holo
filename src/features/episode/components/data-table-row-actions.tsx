import { DotsHorizontalIcon } from '@radix-ui/react-icons';
import { Row } from '@tanstack/react-table';
import { IconSettings, IconTool, IconTrash } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import useEpisodeStore from '../store';
import useSSE from '@/services/sse';
import useEpisodeApi, { Episode } from '@/services/episode';
import useGraphApi from '@/services/graph';
import { toast } from '@/hooks/use-toast';

interface DataTableRowActionsProps {
  row: Row<Episode & { msg: string }>;
}

export function DataTableRowActions({ row }: DataTableRowActionsProps) {
  const { setCurrentRow, setOpen, setData, data, refresh } = useEpisodeStore();
  const graphApi = useGraphApi();

  const sse = useSSE();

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
            setCurrentRow(row.original);
            setOpen('update');
          }}
        >
          Update
          <DropdownMenuShortcut>
            <IconSettings size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuItem
          className='cursor-pointer'
          onClick={async () => {
            const id = row.original.id;

            const r = await graphApi.process(id);

            if (r.code !== 200) {
              toast({
                variant: 'destructive',
                title: 'Error',
                description: r.msg || 'Failed to process episode',
              });
            } else {
              toast({
                title: 'Processing started',
                description:
                  'The episode is being processed in the background.',
              });
              refresh();
            }

            // const gen = sse.run(`/backend/graph/process?episode_id=${id}`);

            // for await (const event of gen) {
            //   const newData = [...data];
            //   if (event.source.event === 'start') {
            //     row.original.status = 'progress';
            //     row.original.msg = 'Processing started';
            //     newData[row.index] = { ...row.original };
            //     setData(newData);
            //   } else if (event.source.event === 'message') {
            //     row.original.msg = event.source.content;
            //     newData[row.index] = { ...row.original };
            //     setData(newData);
            //   } else if (event.source.event === 'error') {
            //     row.original.status = 'error';
            //     row.original.error_msg = event.source.message;
            //     newData[row.index] = { ...row.original };
            //     setData(newData);
            //   } else if (event.source.event === 'done') {
            //     row.original.status = 'success';
            //     row.original.msg = 'Processing completed';
            //     newData[row.index] = { ...row.original };
            //     setData(newData);
            //   }
            // }
          }}
        >
          Process
          <DropdownMenuShortcut>
            <IconTool size={16} />
          </DropdownMenuShortcut>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className='cursor-pointer bg-[hsl(var(--destructive))]'
          onClick={() => {
            setCurrentRow(row.original);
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
