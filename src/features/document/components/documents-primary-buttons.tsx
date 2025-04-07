import { IconDownload, IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { useDocuments } from '../context/documents-context';
import { usePathname, useRouter } from 'next/navigation';

export default function DocumentsPrimaryButtons() {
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
        <span>Import</span> <IconDownload size={18} />
      </Button>
      <Button
        size='sm'
        className='space-x-1'
        onClick={() => {
          setOpen('create');
          setCurrentRow(undefined);
        }}
      >
        <span>Create</span> <IconPlus size={18} />
      </Button>
      <Button
        size='sm'
        className='space-x-1'
        onClick={() => {
          router.push(`${pathname}/multi-model-extraction`);
        }}
      >
        <span>Multi-Modal Extract</span> <IconPlus size={18} />
      </Button>
    </div>
  );
}
