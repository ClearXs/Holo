import { toast } from '@/hooks/use-toast';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { useState } from 'react';
import useSchemaStore from '../store';
import useSchemaApi from '@/services/schema';

export default function SchemaDialogs() {
  const { open, setOpen, selectRows, setSelectRows } = useSchemaStore();

  const [loading, setLoading] = useState(false);

  const schemaApi = useSchemaApi();

  return (
    <>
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
            schemaApi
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
