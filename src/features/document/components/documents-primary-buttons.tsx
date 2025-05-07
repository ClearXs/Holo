import { IconDownload, IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { useDocuments } from '../context/documents-context';
import { usePathname, useRouter } from 'next/navigation';
import useKnowledgeStore from '@/store/knowledge';

export default function DocumentsPrimaryButtons() {
  const knowledge = useKnowledgeStore((state) => state.knowledge);
  return knowledge?.category === 'graph' ? (
    <GraphDocumentPrimaryButtons />
  ) : (
    <DefaultDocumentPrimaryButtons />
  );
}

const DefaultDocumentPrimaryButtons = () => {
  const { setOpen, setCurrentRow } = useDocuments();
  const router = useRouter();
  const pathname = usePathname();
  return (
    <div className='flex gap-2'>
      <Button
        size='sm'
        variant='outline'
        className='space-x-1'
        onClick={() => {
          setOpen('import');
          setCurrentRow(undefined);
        }}
      >
        <IconDownload size={18} /> <span>Import</span>
      </Button>
      <Button
        size='sm'
        className='space-x-1'
        onClick={() => {
          setOpen('create');
          setCurrentRow(undefined);
        }}
      >
        <IconPlus size={18} /> <span>Create</span>
      </Button>
      <Button
        size='sm'
        className='space-x-1'
        onClick={() => {
          router.push(`${pathname}/multi-model-extraction`);
        }}
      >
        <IconPlus size={18} />
        <span>Multi-Modal Extract</span>
      </Button>
    </div>
  );
};

const GraphDocumentPrimaryButtons = () => {
  const { setOpen, setCurrentRow } = useDocuments();
  return (
    <div className='flex gap-2'>
      <Button
        size='sm'
        className='space-x-1'
        onClick={() => {
          setOpen('graph-create');
          setCurrentRow(undefined);
        }}
      >
        <IconPlus size={18} /> <span>Create</span>
      </Button>
    </div>
  );
};
