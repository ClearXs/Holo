import { CardSkeleton } from '@/components/card-skeleton';

interface CardGridSkeletonProps {
  count?: number;
  columns?: 1 | 2 | 3 | 4;
  hasImage?: boolean;
  hasFooter?: boolean;
}

export function CardGridSkeleton({
  count = 6,
  columns = 3,
  hasImage = true,
  hasFooter = true,
}: CardGridSkeletonProps) {
  return (
    <div className={`grid gap-4 sm:grid-cols-1 md:grid-cols-${columns}`}>
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} hasImage={hasImage} hasFooter={hasFooter} />
      ))}
    </div>
  );
}
