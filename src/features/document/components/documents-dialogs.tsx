import { toast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { useDocuments } from '../context/documents-context';
import DocumentsImportDialog from './documents-import-dialog';
import DocumentsMutateDrawer from './documents-mutate-drawer';
import useDocApi from '@/services/doc';
import { useState } from 'react';

export default function DocumentDialogs() {
  const {
    open,
    setOpen,
    currentRow,
    setCurrentRow,
    selectRows,
    setSelectRows,
    refresh,
  } = useDocuments();

  const docApi = useDocApi();
  const [loading, setLoading] = useState(false);

  return (
    <>
      <DocumentsMutateDrawer
        key='documents-create'
        open={open === 'create'}
        onOpenChange={() => setOpen('create')}
      />

      <DocumentsImportDialog
        key='documents-import'
        open={open === 'import'}
        onOpenChange={() => setOpen('import')}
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
              docApi
                .deleteDoc(currentRow.id)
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
                    refresh();
                  } else {
                    toast({ variant: 'destructive', content: res.msg });
                  }
                })
                .finally(() => setLoading(false));
            }}
            title={`Delete this task: ${currentRow.name} ?`}
            desc={
              <>
                You are about to delete a document with the name{' '}
                <strong>{currentRow.name}</strong>. <br />
                This action cannot be undone.
              </>
            }
            confirmText='Delete'
          />

          <ConfirmDialog
            key='documents-extract'
            open={open === 'extract'}
            isLoading={loading}
            onOpenChange={() => {
              setOpen('extract');
              setTimeout(() => {
                setCurrentRow(undefined);
              }, 500);
            }}
            handleConfirm={() => {
              setLoading(true);
              docApi
                .extract(currentRow.id)
                .then(() => {
                  setOpen(null);
                  setTimeout(() => {
                    setCurrentRow(undefined);
                  }, 500);
                })
                .finally(() => setLoading(false));
            }}
            title={`Extract document: ${currentRow.name}`}
            desc={<>extract task running on background</>}
            confirmText='Extract'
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
            docApi
              .multiDeleteDoc(selectRows.map((row) => row.id))
              .then((res) => {
                if (res.code === 200 && res.data) {
                  setOpen(null);
                  setTimeout(() => {
                    setSelectRows([]);
                  }, 500);
                  toast({
                    title: 'Document deleted successfully',
                    description: res.msg,
                  });
                  refresh();
                } else {
                  toast({ variant: 'destructive', content: res.msg });
                }
              })
              .finally(() => setLoading(false));
          }}
          title={`Delete Follow documents?`}
          desc={
            <>
              <div className='flex flex-col gap-2'>
                {selectRows.map((row) => (
                  <span key={row.id} className='text-foreground font-semibold'>
                    {row.name}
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
