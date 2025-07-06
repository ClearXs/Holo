import {
  IconCircleCheck,
  IconCircleX,
  IconExclamationCircle,
  IconStopwatch,
} from '@tabler/icons-react';

export const statuses = [
  {
    value: 'pending',
    label: 'Pending',
    icon: IconExclamationCircle,
  },
  {
    value: 'progress',
    label: 'Progress',
    icon: IconStopwatch,
  },
  {
    value: 'success',
    label: 'Success',
    color: 'hsl(var(--success))',
    icon: IconCircleCheck,
  },
  {
    value: 'error',
    label: 'Failed',
    color: 'hsl(var(--destructive))',
    icon: IconCircleX,
  },
];
