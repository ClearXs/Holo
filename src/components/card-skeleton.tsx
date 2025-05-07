import { Skeleton } from '@/components/ui/skeleton';
import { Card } from '@/components/ui/card';

interface CardSkeletonProps {
  showIcon?: boolean;
  showTag?: boolean;
  showMenu?: boolean;
}

export default function CardSkeleton({
  showIcon = true,
  showTag = true,
  showMenu = true,
}: CardSkeletonProps) {
  return (
    <Card className='p-4 relative overflow-hidden'>
      <div className='flex items-start justify-between'>
        <div className='flex items-start gap-3'>
          {showIcon && (
            <div className='h-10 w-10 flex items-center justify-center rounded-md bg-muted/50'>
              <Skeleton className='h-6 w-6 rounded' />
            </div>
          )}
          <div className='space-y-1'>
            <Skeleton className='h-5 w-32' />
            <Skeleton className='h-4 w-40' />
          </div>
        </div>
        {showTag && <Skeleton className='h-6 w-16 rounded-full' />}
      </div>

      <div className='mt-4'>
        <Skeleton className='h-4 w-full max-w-[250px]' />
      </div>

      {showMenu && (
        <div className='absolute bottom-4 right-4'>
          <Skeleton className='h-6 w-6 rounded-full' />
        </div>
      )}
    </Card>
  );
}
