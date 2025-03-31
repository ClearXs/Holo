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
    icon: IconCircleCheck,
  },
  {
    value: 'failed',
    label: 'Failed',
    icon: IconCircleX,
  },
];
