import { IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import useEpisodeStore from '../store';

export default function QAPrimaryButtons() {
  const { setOpen, setCurrentRow } = useEpisodeStore();
  return (
    <div className='flex gap-2'>
      <Button
        size='sm'
        className='space-x-1 transition-all duration-200 hover:scale-105'
        onClick={() => {
          setOpen('creation');
          setCurrentRow(undefined);
        }}
      >
        <IconPlus size={18} /> <span>Create</span>
      </Button>
    </div>
  );
}
