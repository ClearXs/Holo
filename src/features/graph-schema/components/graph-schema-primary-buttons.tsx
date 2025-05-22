import { IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import useSchemaStore from '../store';

export default function QAPrimaryButtons() {
  const { setMode, setCurrentRow } = useSchemaStore();
  return (
    <div className='flex gap-2'>
      <Button
        size='sm'
        className='space-x-1'
        onClick={() => {
          setMode('builder');
          setCurrentRow(undefined);
        }}
      >
        <IconPlus size={18} /> <span>Create</span>
      </Button>
    </div>
  );
}
