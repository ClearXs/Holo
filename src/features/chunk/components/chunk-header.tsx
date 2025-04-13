import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import { Doc } from '@/services/doc';
import { IconBook } from '@tabler/icons-react';
import dayjs from 'dayjs';

type Props = React.ComponentProps<'div'> & {
  doc?: Doc;
};

export default function ChunkHeader({
  doc,
  children,
  className,
  ...props
}: Props) {
  return (
    <div
      className={cn('flex flex-row gap-2 items-center', className)}
      {...props}
    >
      <IconBook className='w-6 h-6' />
      <div className='grid grid-row-2 '>
        <div className='flex flex-row gap-2'>
          <span className='truncate flex flex-row items-center gap-2 text-sm font-medium'>
            {doc?.name}
          </span>

          {doc?.status === 'error' ? (
            <Tooltip>
              <TooltipTrigger>
                <Badge
                  variant='outline'
                  style={{ color: 'hsl(var(--destructive))' }}
                >
                  {doc?.status}
                </Badge>
              </TooltipTrigger>
              <TooltipContent>{doc.error_msg}</TooltipContent>
            </Tooltip>
          ) : (
            <Badge variant='outline'>{doc?.status}</Badge>
          )}
        </div>
        <div className='flex flex-row gap-2'>
          <SimpleDescription name='ID:' value={doc?.id} />
          <Separator orientation='vertical' />
          <SimpleDescription
            name='CreateAt:'
            value={
              doc?.create_at &&
              dayjs(doc?.create_at).format('YYYY-MM-DD HH:mm:ss')
            }
          />
        </div>
      </div>
      {children}
    </div>
  );
}

type SimpleDescriptionProps = {
  name: string;
  value?: string;
};

const SimpleDescription = ({ name, value }: SimpleDescriptionProps) => {
  return (
    <span className='text-sm flex flex-row items-center gap-2'>
      <label className='col-span-1 text-foreground'>{name}</label>
      <span className='col-span-1'>{value}</span>
    </span>
  );
};
