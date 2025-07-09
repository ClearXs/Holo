import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import useThreadApi, { Thread } from '@/services/thread';
import useMessageState from '@/store/message';
import useThreadState from '@/store/thread';
import { PlusIcon } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export default function SideThread() {
  const threadApi = useThreadApi();
  const [threads, setThreads] = useState<Thread[]>([]);
  const threadState = useThreadState();
  const messageState = useMessageState();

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

  const handleNewThread = useMemo(() => {
    return () => {
      threadState.setThread(undefined);
      messageState.setChats([]);
    };
  }, []);

  return (
    <div className='bg-background overflow-auto flex flex-col gap-1 h-full'>
      <Button
        className='hover:bg-muted flex items-center justify-start gap-1 rounded-lg px-2.5 py-2 text-start'
        variant='ghost'
        onClick={handleNewThread}
      >
        <PlusIcon />
        New Thread
      </Button>

      <Separator />

      <ScrollArea>
        <div className='flex flex-col gap-1'>
          {threads.map((thread) => (
            <div
              key={thread.id}
              className={cn(
                'px-2 placeholder:flex flex-row hover:bg-muted cursor-pointer h-10 items-center',
                thread.id === threadState.thread?.id && 'bg-muted'
              )}
              onClick={() => threadState.setThread(thread)}
            >
              <span className='text-sm truncate'>{thread.title}</span>
              <Button size='sm' variant='ghost' className='ml-auto'>
                1
              </Button>
            </div>
          ))}
        </div>
      </ScrollArea>
    </div>
  );
}
