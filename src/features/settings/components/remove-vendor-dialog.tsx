import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useLLM } from '@/context/llm-context';
import { toast } from '@/hooks/use-toast';
import useLLMApi, { Vendor } from '@/services/llm';
import { IconTrash } from '@tabler/icons-react';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';

export type Props = {
  open: boolean;
  openChange: (open: boolean) => void;
  vendor: Vendor;
};

export default function RemoveVendorDialog({
  open,
  openChange,
  vendor,
}: Props) {
  const llmApi = useLLMApi();
  const llm = useLLM();

  const [loading, setLoading] = useState(false);

  const onRemoveVendor = async () => {
    setLoading(true);
    const res = await llmApi.removeVendor(vendor.id);
    if (res.code === 200) {
      await llm.refresh();
      toast({ title: 'Vendor removed successfully.' });
      openChange(false);
    } else {
      toast({
        variant: 'destructive',
        title: 'Failed to remove vendor.',
        description: res.msg,
      });
    }
    setLoading(false);
  };

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Remove Vendor</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove vendor{' '}
            <strong>{vendor.name}</strong>?
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <DialogClose>
            <Button variant='outline' size='sm'>
              Cancel
            </Button>
          </DialogClose>
          <Button
            className='ml-auto'
            size='sm'
            disabled={loading}
            onClick={onRemoveVendor}
            variant='destructive'
          >
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <IconTrash />
            )}
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
