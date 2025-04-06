import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { ModelInfo } from '@/services/llm';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow?: ModelInfo;
}

export default function DocumentsMutateDrawer({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
      }}
    >
      <SheetContent className='flex flex-col'>
        <SheetHeader className='text-left'>
          <SheetTitle>{'Details'} Model</SheetTitle>
        </SheetHeader>
        <pre className='mt-2 rounded-md bg-slate-950 p-2 overflow-y-auto'>
          <code>{JSON.stringify(currentRow, null, 2)}</code>
        </pre>
        <SheetFooter className='gap-2'>
          <SheetClose asChild>
            <Button variant='outline'>Close</Button>
          </SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
