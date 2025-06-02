import { Config } from '@/services/config';
import { SettingsProps } from '../settings';
import { Vendor } from '@/services/llm';
import useModelStore from '@/store/model';
import { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Button, buttonVariants } from '@/components/ui/button';
import { IconMinus, IconPlus } from '@tabler/icons-react';
import RemoveVendorDialog from './remove-vendor-dialog';
import AddVendorDialog from './add-vendor-dialog';

type SidebarVendorProps = {
  config: Config;
  updateConfig: SettingsProps['updateConfig'];
  onSelectVendor: (vendor: Vendor) => void;
};

export default function SidebarVendor({ onSelectVendor }: SidebarVendorProps) {
  const vendors = useModelStore((state) => state.vendors);
  const [tempVendors, setTempVendors] = useState<Vendor[]>(vendors);
  const [openRemoveDialog, setOpenRemoveDialog] = useState<boolean>(false);
  const [openAddDialog, setOpenAddDialog] = useState<boolean>(false);
  const [selectVendor, setSelectVendor] = useState<Vendor | undefined>(
    undefined
  );
  const [removeVendor, setRemoveVendor] = useState<Vendor | undefined>(
    undefined
  );

  useEffect(() => {
    if (tempVendors.length > 0) {
      onSetSelectVendor(tempVendors[0]);
    }
  }, []);

  const onSetSelectVendor = (vendor: Vendor) => {
    setSelectVendor(vendor);
    onSelectVendor(vendor);
  };

  const filterVendor = (name: string) => {
    if (name === '') {
      setTempVendors(vendors);
    }
    const newTempVendors = vendors.filter((vendor) =>
      vendor.name.includes(name)
    );
    setTempVendors(newTempVendors);
  };

  const hybridVendors = () => {
    return tempVendors.map((temp) => {
      const vendor = vendors.find((v) => v.id === temp.id);
      if (vendor) {
        return vendor;
      } else {
        return temp;
      }
    });
  };

  return (
    <>
      <div className='flex flex-col gap-2 w-64'>
        <header className='flex flex-row items-center justify-between gap-2'>
          <Input
            placeholder='Enter vendor name'
            onChange={(e) => filterVendor(e.target.value)}
          />
        </header>
        <ScrollArea className='flex-1 -mx-1 px-3'>
          {hybridVendors().map((item) => (
            <div
              key={item.name}
              className={cn(
                buttonVariants({ variant: 'ghost' }),
                selectVendor?.id === item.id
                  ? 'bg-muted hover:bg-muted'
                  : 'hover:bg-transparent hover:underline',
                'cursor-pointer',
                'flex flex-row items-center justify-center'
              )}
              onClick={(e) => {
                e.stopPropagation();
                onSetSelectVendor(item);
              }}
            >
              <div
                className='mr-2'
                style={{
                  backgroundImage: `url(${item.icon})`,
                  backgroundSize: 'cover',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                }}
                aria-label={`${item.icon} logo`}
              ></div>
              <span className='truncate'> {item.name}</span>

              <Button
                size='sm'
                variant='ghost'
                className='ml-auto px-1'
                onClick={(e) => {
                  e.stopPropagation();
                  setRemoveVendor(item);
                  setOpenRemoveDialog(true);
                }}
              >
                <IconMinus />
              </Button>
            </div>
          ))}
        </ScrollArea>
        <Button
          className='w-full ml-auto'
          size='sm'
          onClick={() => setOpenAddDialog(true)}
        >
          <IconPlus /> Add Vendor
        </Button>
      </div>
      <AddVendorDialog open={openAddDialog} openChange={setOpenAddDialog} />
      {removeVendor && (
        <RemoveVendorDialog
          open={openRemoveDialog}
          openChange={(open) => {
            if (open === false) {
              setRemoveVendor(undefined);
            }
            setOpenRemoveDialog(open);
          }}
          vendor={removeVendor}
        />
      )}
    </>
  );
}
