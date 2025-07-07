import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import useThreadApi, { Thread } from '@/services/thread';
import { PlusIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function SideThread() {
  const threadApi = useThreadApi();

  const [threads, setThreads] = useState<Thread[]>([]);

  useEffect(() => {
    threadApi.list().then((res) => {
      if (res.code === 200) {
        setThreads(res.data);
      } else {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: res.msg || 'Failed to load threads.',
        });
      }
    });
  }, []);

  return (
    <div className='bg-background overflow-auto flex flex-col gap-1'>
      <Button
        className='hover:bg-muted flex items-center justify-start gap-1 rounded-lg px-2.5 py-2 text-start'
        variant='ghost'
      >
        <PlusIcon />
        New Thread
      </Button>

      <Separator />

      <ScrollArea>
        <div className='flex flex-col gap-1'>
          {threads.map((thread) => (
            <div key={thread.id} className='flex flex-row hover:bg-muted'>
              <span className='truncate font-semibold'>{thread.title}</span>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
