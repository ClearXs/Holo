import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import useSettingsStore from '@/store/settings';
import Settings from './settings';
import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import useConfigStore from '@/store/config';
import useConfigApi, { Config } from '@/services/config';
import { toast } from '@/hooks/use-toast';
import { Loader2, Save } from 'lucide-react';

export default function SettingsDialog() {
  const settingsStore = useSettingsStore();
  const [loading, setLoading] = useState<boolean>(false);

  const configApi = useConfigApi();
  const configStore = useConfigStore();
  const [tempConfig, setTempConfig] = useState<Config>(configStore.config!);

  useEffect(() => {
    configApi.read().then((res) => {
      if (res.code === 200 && res.data) {
        configStore.setConfig(res.data);
      }
    });

    return () => {
      settingsStore.reset();
    };
  }, []);

  const saveChangeConfig = () => {
    setLoading(true);
    configApi
      .write(tempConfig)
      .then((res) => {
        if (res.code === 200) {
          toast({
            title: 'Configuration updated successfully!',
            description:
              'Your database and vector store settings have been saved.',
          });
        } else {
          toast({
            title: 'Failed to update configuration.',
            description: res.msg,
            variant: 'destructive',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    settingsStore.open && (
      <Dialog
        open={settingsStore.open}
        onOpenChange={(open) => {
          if (!open) {
            setTimeout(() => {
              document.body.style.removeProperty('pointer-events');
            }, 500);
          }
          settingsStore.setOpen(open);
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
            <DialogDescription className='flex flex-row items-center '>
              Manage your account settings and set e-mail preferences..
              <Button
                className='ml-auto'
                size='sm'
                onClick={saveChangeConfig}
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                ) : (
                  <Save />
                )}
                Save & Changes
              </Button>
            </DialogDescription>
          </DialogHeader>
          <Settings config={tempConfig} updateConfig={setTempConfig} />
        </DialogContent>
      </Dialog>
    )
  );
}
