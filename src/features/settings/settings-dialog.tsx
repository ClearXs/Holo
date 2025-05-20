import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import useSettingsDialogStore from '@/store/settings-dialog';
import Settings from './settings';

export default function SettingsDialog() {
  const settingsDialogStore = useSettingsDialogStore();

  return (
    <Dialog
      open={settingsDialogStore.open}
      onOpenChange={(open) => {
        if (!open) {
          setTimeout(() => {
            document.body.style.removeProperty('pointer-events');
          }, 500);
        }
        settingsDialogStore.setOpen(open);
      }}
    >
      <DialogContent
        style={{
          width: '60%',
          height: '75%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <DialogHeader>
          <DialogTitle>Settings</DialogTitle>
          <DialogDescription>
            Manage your account settings and set e-mail preferences..
          </DialogDescription>
        </DialogHeader>
        <Settings />
      </DialogContent>
    </Dialog>
  );
}
