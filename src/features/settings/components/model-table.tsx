import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import useModelStore from '@/store/model';
import { ChevronsUpDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import ModelCard, { ModelCardProps } from './model-card';
import _ from 'lodash';
import { cn } from '@/lib/utils';
import { IconCheck, IconPlus, IconX } from '@tabler/icons-react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

export type Props = {
  filterModel?: string;
  filterTag?: string;
  classname?: string;
  operation?: ModelCardProps['operation'];
};

export default function ModelTable({
  filterModel,
  filterTag,
  classname,
  operation,
}: Props) {
  const vendors = useModelStore((state) => state.vendors);
  const models = useModelStore((state) => state.models);

  const tempModels = useMemo(() => {
    return models.filter((model) => {
      const matchesTag =
        filterTag && filterTag !== 'all'
          ? model.tags?.includes(filterTag)
          : true;
      const matchesName = filterModel
        ? model.name.toLowerCase().includes(filterModel.toLowerCase())
        : true;
      return matchesTag && matchesName;
    });
  }, [filterModel, filterTag, models]);

  const [vendorCollapse, setVendorCollapse] = useState<Map<string, boolean>>(
    new Map()
  );

  const [vendorAdd, setVendorAdd] = useState<Map<string, boolean>>(new Map());

  useEffect(() => {
    const initialState = new Map<string, boolean>();
    vendors.forEach((vendor) => initialState.set(vendor.id, false));
    setVendorCollapse(initialState);
  }, [vendors]);

  useEffect(() => {
    const initialState = new Map<string, boolean>();
    vendors.forEach((vendor) => initialState.set(vendor.id, false));
    setVendorAdd(initialState);
  }, [vendors]);

  return (
    <div className={cn('flex flex-col gap-2', classname)}>
      {vendors.map((vendor) => {
        return (
          <Collapsible
            open={vendorCollapse.get(vendor.id)}
            key={vendor.id}
            onOpenChange={(open) => {
              setVendorCollapse((prev) => new Map(prev).set(vendor.id, open));
            }}
            className='flex flex-col gap-2 items-start'
          >
            <div className='flex flex-row items-center gap-2 w-full'>
              <div
                className='mr-2'
                style={{
                  backgroundImage: `url(${vendor.icon})`,
                  backgroundSize: 'cover',
                  width: '24px',
                  height: '24px',
                  borderRadius: '50%',
                }}
                aria-label={`${vendor.icon} logo`}
              />
              <h4>{vendor.name}</h4>
              <CollapsibleTrigger asChild>
                <Button variant='ghost' size='icon' className='ml-auto'>
                  <ChevronsUpDown />
                </Button>
              </CollapsibleTrigger>
            </div>

            <CollapsibleContent className='flex flex-col gap-2 w-full px-3'>
              {tempModels
                .filter((model) => model.vendor === vendor.name)
                .map((model) => {
                  return (
                    <ModelCard
                      status='edit'
                      key={model.id}
                      model={model}
                      vendor={vendor}
                      operation={operation}
                    />
                  );
                })}
              {vendorAdd.get(vendor.id) === true ? (
                <ModelCard
                  status='add'
                  vendor={vendor}
                  onAddCancel={() =>
                    setVendorAdd((prev) => new Map(prev).set(vendor.id, false))
                  }
                  onAddAfter={() => {
                    setVendorAdd((prev) => new Map(prev).set(vendor.id, false));
                  }}
                />
              ) : (
                <Button
                  size='sm'
                  variant='outline'
                  onClick={() => {
                    setVendorAdd((prev) => new Map(prev).set(vendor.id, true));
                  }}
                >
                  <IconPlus />
                </Button>
              )}
            </CollapsibleContent>
          </Collapsible>
        );
      })}

      <Collapsible className='flex flex-col gap-2 items-center'>
        <div className='flex flex-row items-center gap-2 w-full'>
          <div
            className='mr-2'
            style={{
              backgroundSize: 'cover',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
            }}
          />
          <h4>unclassified</h4>
          <CollapsibleTrigger asChild>
            <Button variant='ghost' size='icon' className='size-8 ml-auto'>
              <ChevronsUpDown />
            </Button>
          </CollapsibleTrigger>
        </div>

        <CollapsibleContent className='flex flex-col gap-2 w-full px-3'>
          {tempModels
            .filter((model) => _.isEmpty(model.vendor))
            .map((model) => {
              return (
                <ModelCard key={model.id} model={model} operation={operation} />
              );
            })}
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}
