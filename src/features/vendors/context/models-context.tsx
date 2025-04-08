import React, { useState } from 'react';
import useDialogState from '@/hooks/use-dialog-state';
import { Vendor } from '@/services/llm';

type VendorsDialogType = 'edit';

export interface VendorsContextType {
  open: VendorsDialogType | null;
  setOpen: (str: VendorsDialogType | null) => void;
  currentRow?: Vendor;
  setCurrentRow: React.Dispatch<React.SetStateAction<Vendor | undefined>>;
}

const VendorsContext = React.createContext<VendorsContextType | undefined>(
  undefined
);

interface Props {
  children: React.ReactNode;
}

export default function VendorsProvider({ children }: Props) {
  const [open, setOpen] = useDialogState<VendorsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Vendor | undefined>();
  return (
    <VendorsContext value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </VendorsContext>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useVendors = () => {
  const modelsContext = React.useContext(VendorsContext);

  if (!modelsContext) {
    throw new Error('useVendors has to be used within <VendorsContext>');
  }

  return modelsContext;
};
