import { IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import useQAStore from '../store';

export default function QAPrimaryButtons() {
  const { setOpen, setCurrentRow } = useQAStore();
  return (
    <div className='flex gap-2'>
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
    </div>
  );
}
