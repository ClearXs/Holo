import DocumentsMutateDrawer from './models-mutate-drawer';
import { useModels } from '../context/models-context';

export default function ModelsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useModels();
  return (
    <>
      {currentRow && (
        <>
          <DocumentsMutateDrawer
            key={`documents-details-${currentRow.id}`}
            open={open === 'details'}
            onOpenChange={() => {
              setOpen('details');
              setTimeout(() => {
                setCurrentRow(undefined);
              }, 500);
            }}
            currentRow={currentRow}
          />
        </>
      )}
    </>
  );
}
