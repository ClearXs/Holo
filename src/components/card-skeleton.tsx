import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

interface CardSkeletonProps {
  hasImage?: boolean;
  imageHeight?: number;
  hasFooter?: boolean;
}

export function CardSkeleton({
  hasImage = true,
  imageHeight = 100,
  hasFooter = true,
}: CardSkeletonProps) {
  return (
    <Card>
      {hasImage && (
        <div
          className='relative w-full overflow-hidden'
          style={{ height: `${imageHeight}px` }}
        >
          <Skeleton className='absolute inset-0 h-full w-full' />
        </div>
      )}
      <CardHeader className='space-y-2'>
        <Skeleton className='h-5 w-2/3' />
        <Skeleton className='h-4 w-1/2' />
      </CardHeader>
      <CardContent className='space-y-2'>
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-full' />
        <Skeleton className='h-4 w-3/4' />
      </CardContent>
      {hasFooter && (
        <CardFooter className='flex justify-between'>
          <Skeleton className='h-9 w-24' />
          <Skeleton className='h-9 w-9 rounded-full' />
        </CardFooter>
      )}
    </Card>
  );
}
