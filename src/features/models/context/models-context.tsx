import React, { useState } from 'react';
import useDialogState from '@/hooks/use-dialog-state';
import { Doc } from '@/services/doc';

type ModelsDialogType = 'details';

export interface ModelsContextType {
  open: ModelsDialogType | null;
  setOpen: (str: ModelsDialogType | null) => void;
  currentRow?: Doc;
  setCurrentRow: React.Dispatch<React.SetStateAction<Doc | undefined>>;
}

const ModelsContext = React.createContext<ModelsContextType | undefined>(
  undefined
);

interface Props {
  children: React.ReactNode;
}

export default function ModelsProvider({ children }: Props) {
  const [open, setOpen] = useDialogState<ModelsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Doc | undefined>();
  return (
    <ModelsContext value={{ open, setOpen, currentRow, setCurrentRow }}>
      {children}
    </ModelsContext>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useModels = () => {
  const modelsContext = React.useContext(ModelsContext);

  if (!modelsContext) {
    throw new Error('useModels has to be used within <ModelsContext>');
  }

  return modelsContext;
};
