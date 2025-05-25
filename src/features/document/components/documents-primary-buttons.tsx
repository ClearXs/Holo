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
}
