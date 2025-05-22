import { toast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { useState } from 'react';
import useSchemaStore from '../store';
import useGraphSchemaApi from '@/services/graph-schema';

export default function SchemaDialogs() {
  const {
    open,
    setOpen,
    currentRow,
    setCurrentRow,
    selectRows,
    setSelectRows,
    refresh,
  } = useSchemaStore();

  const [loading, setLoading] = useState(false);

  const graphSchemaApi = useGraphSchemaApi();

  return (
    <>
      {currentRow && (
        <>
          <ConfirmDialog
            key='documents-delete'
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
              graphSchemaApi
                .deleted(currentRow.id)
                .then((res) => {
                  if (res.code === 200 && res.data) {
                    setOpen(null);
                    setTimeout(() => {
                      setCurrentRow(undefined);
                    }, 500);
                    toast({
                      title: 'schema deleted successfully',
                      description: res.msg,
                    });
                    refresh();
                  } else {
                    toast({ variant: 'destructive', content: res.msg });
                  }
                })
                .finally(() => setLoading(false));
            }}
            title={`Delete this Schema: ${currentRow.graph_schema?.model_name} ?`}
            desc={
              <>
                You are about to delete a Schema with the name{' '}
                <strong>{currentRow.graph_schema?.model_name}</strong>. <br />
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
            setOpen(null);
          }}
          handleConfirm={() => {
            setLoading(true);
            graphSchemaApi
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
                    {row.graph_schema?.model_name}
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
