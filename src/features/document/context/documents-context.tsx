import React, { useState } from 'react';
import useDialogState from '@/hooks/use-dialog-state';
import { Doc } from '@/services/doc';

type DocumentsDialogType =
  | 'create'
  | 'update'
  | 'delete'
  | 'import'
  | 'chunk'
  | 'extract';

export interface DocumentsContextType {
  open: DocumentsDialogType | null;
  setOpen: (str: DocumentsDialogType | null) => void;
  currentRow?: Doc;
  setCurrentRow: React.Dispatch<React.SetStateAction<Doc | undefined>>;
  refresh: () => void;
}

const DocumentsContext = React.createContext<DocumentsContextType | undefined>(
  undefined
);

interface Props {
  children: React.ReactNode;
  refresh: DocumentsContextType['refresh'];
}

export default function DocumentsProvider({ children, refresh }: Props) {
  const [open, setOpen] = useDialogState<DocumentsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Doc | undefined>();
  return (
    <DocumentsContext
      value={{ open, setOpen, currentRow, setCurrentRow, refresh }}
    >
      {children}
    </DocumentsContext>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useDocuments = () => {
  const documentsContext = React.useContext(DocumentsContext);

  if (!documentsContext) {
    throw new Error('useDocuments has to be used within <DocumentsContext>');
  }

  return documentsContext;
};
