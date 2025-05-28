import { Dialog, DialogClose, DialogContent } from '@/components/ui/dialog';
import Editor from './editor';

export type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function EditorDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange} modal={false}>
      <DialogContent className='w-full h-full p-0'>
        <Editor onClose={() => onOpenChange(false)} />
      </DialogContent>
      <DialogClose>123</DialogClose>
    </Dialog>
  );
}
