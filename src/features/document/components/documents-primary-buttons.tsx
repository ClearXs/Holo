import { IconPlus } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { usePathname, useRouter } from 'next/navigation';

export default function DocumentsPrimaryButtons() {
  const router = useRouter();
  const pathname = usePathname();
  return (
    <div className='flex gap-2'>
      <Button
        size='sm'
        className='transition-all duration-200 hover:scale-105'
        onClick={() => {
          router.push(`${pathname}/multi-model-extraction`);
        }}
      >
        <IconPlus size={18} />
        <span>Multi-Modal Extract</span>
      </Button>
    </div>
  );
}
