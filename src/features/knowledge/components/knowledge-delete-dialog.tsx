import { ConfirmDialog } from '@/components/confirm-dialog';
import { toast } from '@/hooks/use-toast';
import useKnowledgeApi, { Knowledge } from '@/services/knowledge';
import { useState } from 'react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onFinish?: () => void;
  currentRow?: Knowledge;
}

export default function KnowledgeDeleteDialog({
  open,
  onOpenChange,
  onFinish,
  currentRow,
}: Props) {
  const [loading, setLoading] = useState(false);
  const knowledgeApi = useKnowledgeApi();

  return (
    <ConfirmDialog
      key='knowledge-delete'
      destructive
      open={open}
      onOpenChange={(e) => {
        onOpenChange(e);
      }}
      isLoading={loading}
      handleConfirm={() => {
        knowledgeApi
          .deleted(currentRow!.id)
          .then((res) => {
            if (res.code === 200) {
              toast({
                title: 'The following knowledge has been deleted:',
                description: (
                  <pre className='mt-2 w-[340px] rounded-md bg-slate-950 p-4'>
                    <code className='text-white'>
                      {JSON.stringify(currentRow, null, 2)}
                    </code>
                  </pre>
                ),
              });
              onOpenChange(false);
              onFinish?.();
            } else {
              toast({
                variant: 'destructive',
                title: 'Error',
                description: res.msg,
              });
            }
          })
          .finally(() => setLoading(false));
      }}
      className='max-w-md'
      title={`Delete this Knowledge: ${currentRow?.name} ?`}
      desc={
        <>
          You are about to delete a task with the name{' '}
          <strong>{currentRow?.name}</strong>. <br />
          This action cannot be undone.
        </>
      }
      confirmText='Delete'
    />
  );
}
