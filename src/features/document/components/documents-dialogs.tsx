import { toast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { useDocuments } from '../context/documents-context';
import DocumentsImportDialog from './documents-import-dialog';
import DocumentsMutateDrawer from './documents-mutate-drawer';
import useDocApi from '@/services/doc';
import { useState } from 'react';
import DocumentsChunkDrawer from './documents-chunk-drawer';

export default function DocumentDialogs() {
  const { open, setOpen, currentRow, setCurrentRow, refresh } = useDocuments();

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

      <DocumentsChunkDrawer
        key='documents-chunk'
        open={open === 'chunk'}
        onOpenChange={() => setOpen('chunk')}
        currentRow={currentRow!}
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
        </>
      )}
    </>
  );
}
