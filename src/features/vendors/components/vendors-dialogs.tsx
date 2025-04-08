import { useVendors } from '../context/models-context';
import VendorsMutateDrawer from './vendors-mutate-drawer';

export default function ModelsDialogs() {
  const { open, setOpen, currentRow, setCurrentRow } = useVendors();
  return (
    <>
      {currentRow && (
        <>
          <VendorsMutateDrawer
            key={`documents-details-${currentRow.id}`}
            open={open === 'edit'}
            onOpenChange={() => {
              setOpen('edit');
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
