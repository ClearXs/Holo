import React, { useState } from 'react';
import useDialogState from '@/hooks/use-dialog-state';
import { Doc } from '@/services/doc';

type DocumentsDialogType =
  | 'create'
  | 'update'
  | 'delete'
  | 'import'
  | 'multi-delete'
  | 'extract'
  | 'graph-create';

export interface DocumentsContextType {
  open: DocumentsDialogType | null;
  setOpen: (str: DocumentsDialogType | null) => void;
  currentRow?: Doc;
  setCurrentRow: React.Dispatch<React.SetStateAction<Doc | undefined>>;
  selectRows: Doc[];
  setSelectRows: React.Dispatch<React.SetStateAction<Doc[]>>;
  refresh: () => void;
  loading: boolean;
}

const DocumentsContext = React.createContext<DocumentsContextType | undefined>(
  undefined
);

interface Props {
  children: React.ReactNode;
  refresh: DocumentsContextType['refresh'];
  loading: DocumentsContextType['loading'];
}

export default function DocumentsProvider({
  children,
  refresh,
  loading,
}: Props) {
  const [open, setOpen] = useDialogState<DocumentsDialogType>(null);
  const [currentRow, setCurrentRow] = useState<Doc | undefined>();
  const [selectRows, setSelectRows] = useState<Doc[]>([]);
  return (
    <DocumentsContext
      value={{
        loading,
        open,
        setOpen,
        currentRow,
        setCurrentRow,
        refresh,
        selectRows,
        setSelectRows,
      }}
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
