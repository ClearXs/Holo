import { toast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/confirm-dialog';
import EpisodeMutateDrawer from './episode-mutate-drawer';
import { useState } from 'react';
import useEpisodeStore from '../store';
import useEpisodeApi from '@/services/episode';
import EpisodeCreationDialog from './episode-creation-dialog';

export default function EpisodeDialogs() {
  const {
    open,
    setOpen,
    currentRow,
    setCurrentRow,
    selectRows,
    setSelectRows,
    refresh,
    setCreationMethod,
  } = useEpisodeStore();

  const [loading, setLoading] = useState(false);
  const EpisodeApi = useEpisodeApi();

  return (
    <>
      <EpisodeMutateDrawer
        key='episode-create'
        open={open === 'create'}
        onOpenChange={() => setOpen(null)}
      />

      <EpisodeCreationDialog
        open={open === 'creation'}
        onOpenChange={() => setOpen(null)}
        onChoose={(method) => {
          setOpen('create');
          setCreationMethod(method);
        }}
      />

      {currentRow && (
        <>
          <EpisodeMutateDrawer
            key={`episode-update-${currentRow.id}`}
            open={open === 'update'}
            onOpenChange={() => {
              setOpen(null);
              setTimeout(() => {
                setCurrentRow(undefined);
              }, 500);
            }}
            currentRow={currentRow}
          />

          <ConfirmDialog
            key='episode-delete'
            destructive
            open={open === 'delete'}
            isLoading={loading}
            onOpenChange={() => {
              setOpen(null);
              setTimeout(() => {
                setCurrentRow(undefined);
              }, 500);
            }}
            handleConfirm={() => {
              setLoading(true);
              EpisodeApi.deleted(currentRow.id)
                .then((res) => {
                  if (res.code === 200 && res.data) {
                    setOpen(null);
                    setTimeout(() => {
                      setCurrentRow(undefined);
                    }, 500);
                    toast({
                      title: 'Episode deleted successfully',
                      description: res.msg,
                    });
                    refresh();
                  } else {
                    toast({ variant: 'destructive', content: res.msg });
                  }
                })
                .finally(() => setLoading(false));
            }}
            title={`Delete this Episode: ${currentRow.id} ?`}
            desc={
              <>
                You are about to delete a Episode with the name{' '}
                <strong>{currentRow.id}</strong>. <br />
                This action cannot be undone.
              </>
            }
            confirmText='Delete'
          />
        </>
      )}

      {selectRows.length > 0 && (
        <ConfirmDialog
          key='episode-deletes'
          destructive
          open={open === 'multi-delete'}
          isLoading={loading}
          onOpenChange={() => {
            setOpen(null);
          }}
          handleConfirm={() => {
            setLoading(true);
            EpisodeApi.multiDeleted(selectRows.map((row) => row.id))
              .then((res) => {
                if (res.code === 200 && res.data) {
                  setOpen(null);
                  setTimeout(() => {
                    setSelectRows([]);
                  }, 500);
                  toast({
                    title: 'Episode deleted successfully',
                    description: res.msg,
                  });
                  refresh();
                } else {
                  toast({ variant: 'destructive', content: res.msg });
                }
              })
              .finally(() => setLoading(false));
          }}
          title={`Delete Follow Episode?`}
          desc={
            <>
              <div className='flex flex-col gap-2'>
                {selectRows.map((row) => (
                  <span key={row.id} className='text-foreground font-semibold'>
                    {row.id}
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
