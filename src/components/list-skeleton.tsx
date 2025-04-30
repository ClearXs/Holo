import { Skeleton } from '@/components/ui/skeleton';

export type ListItemVariant =
  | 'simple'
  | 'with-avatar'
  | 'with-description'
  | 'with-avatar-description'
  | 'with-actions'
  | 'with-avatar-actions'
  | 'with-checkbox';

interface ListSkeletonProps {
  items?: number;
  variant?: ListItemVariant;
  showDivider?: boolean;
  avatarSize?: number;
}

export function ListSkeleton({
  items = 5,
  variant = 'simple',
  showDivider = true,
  avatarSize = 40,
}: ListSkeletonProps) {
  return (
    <div className='w-full rounded-md border'>
      <ul className='divide-y divide-border'>
        {Array.from({ length: items }).map((_, index) => (
          <li key={index} className={`${showDivider ? '' : 'border-none'} p-4`}>
            <div className='flex items-center gap-3'>
              {/* Checkbox */}
              {variant === 'with-checkbox' && (
                <Skeleton className='h-4 w-4 rounded' />
              )}

              {/* Avatar */}
              {(variant === 'with-avatar' ||
                variant === 'with-avatar-description' ||
                variant === 'with-avatar-actions') && (
                <Skeleton
                  className='shrink-0 rounded-full'
                  style={{
                    width: `${avatarSize}px`,
                    height: `${avatarSize}px`,
                  }}
                />
              )}

              {/* Content */}
              <div className='flex-1 space-y-2'>
                <Skeleton className='h-5 w-full max-w-[180px]' />

                {/* Description */}
                {(variant === 'with-description' ||
                  variant === 'with-avatar-description') && (
                  <Skeleton className='h-4 w-full max-w-[240px]' />
                )}
              </div>

              {/* Actions */}
              {(variant === 'with-actions' ||
                variant === 'with-avatar-actions') && (
                <div className='flex items-center gap-2'>
                  <Skeleton className='h-9 w-9 rounded-md' />
                  <Skeleton className='h-9 w-9 rounded-md' />
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
