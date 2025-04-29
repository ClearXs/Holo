import { toast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/confirm-dialog';
import DocumentsMutateDrawer from './qa-mutate-drawer';
import { useState } from 'react';
import useQAStore from '../store';
import useQaApi from '@/services/qa';

export default function DocumentDialogs() {
  const {
    open,
    setOpen,
    currentRow,
    setCurrentRow,
    selectRows,
    setSelectRows,
  } = useQAStore();

  const [loading, setLoading] = useState(false);

  const qaApi = useQaApi();

  return (
    <>
      <DocumentsMutateDrawer
        key='documents-create'
        open={open === 'create'}
        onOpenChange={() => setOpen('create')}
      />

      {currentRow && (
        <>
          <DocumentsMutateDrawer
            key={`documents-update-${currentRow.id}`}
            open={open === 'update'}
            onOpenChange={() => {
              setOpen('update');
              setTimeout(() => {
                setCurrentRow(undefined);
              }, 500);
            }}
            currentRow={currentRow}
          />

          <ConfirmDialog
            key='documents-delete'
            destructive
            open={open === 'delete'}
            isLoading={loading}
            onOpenChange={() => {
              setOpen('delete');
              setTimeout(() => {
                setCurrentRow(undefined);
              }, 500);
            }}
            handleConfirm={() => {
              setLoading(true);
              qaApi
                .deleted(currentRow.question)
                .then((res) => {
                  if (res.code === 200 && res.data) {
                    setOpen(null);
                    setTimeout(() => {
                      setCurrentRow(undefined);
                    }, 500);
                    toast({
                      title: 'Document deleted successfully',
                      description: res.msg,
                    });
                  } else {
                    toast({ variant: 'destructive', content: res.msg });
                  }
                })
                .finally(() => setLoading(false));
            }}
            title={`Delete this qa: ${currentRow.question} ?`}
            desc={
              <>
                You are about to delete a document with the name{' '}
                <strong>{currentRow.question}</strong>. <br />
                This action cannot be undone.
              </>
            }
            confirmText='Delete'
          />
        </>
      )}

      {selectRows.length > 0 && (
        <ConfirmDialog
          key='documents-deletes'
          destructive
          open={open === 'multi-delete'}
          isLoading={loading}
          onOpenChange={() => {
            setOpen('multi-delete');
          }}
          handleConfirm={() => {
            setLoading(true);
            qaApi
              .multiDeleted(selectRows.map((row) => row.id))
              .then((res) => {
                if (res.code === 200 && res.data) {
                  setOpen(null);
                  setTimeout(() => {
                    setSelectRows([]);
                  }, 500);
                  toast({
                    title: 'qa deleted successfully',
                    description: res.msg,
                  });
                  refresh();
                } else {
                  toast({ variant: 'destructive', content: res.msg });
                }
              })
              .finally(() => setLoading(false));
          }}
          title={`Delete Follow qa?`}
          desc={
            <>
              <div className='flex flex-col gap-2'>
                {selectRows.map((row) => (
                  <span key={row.id} className='text-foreground font-semibold'>
                    {row.question}
                  </span>
                ))}
              </div>
            </>
          }
          confirmText='Delete'
        />
      )}
    </>
  );
}
