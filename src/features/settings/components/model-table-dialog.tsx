import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import useModelStore from '@/store/model';
import { useCallback, useState } from 'react';
import ModelTable from './model-table';
import { ScrollArea } from '@/components/ui/scroll-area';
import { debounce } from 'lodash';
import { ModelCardProps } from './model-card';

export type Props = {
  open: boolean;
  openChange: (open: boolean) => void;
  operation?: ModelCardProps['operation'];
};

export default function ModelTableDialog({
  open,
  openChange,
  operation,
}: Props) {
  const tags = useModelStore((state) => state.tags);

  const [filterTag, setFilterTag] = useState<string>('all');
  const [filterModel, setFilterModel] = useState<string>();

  const debouncedSetFilter = useCallback(
    debounce(async (value) => {
      await setFilterModel(value);
    }, 500),
    [setFilterModel]
  );

  const handleInputChange = (e) => {
    debouncedSetFilter(e.target.value);
  };

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent className='gap-0 flex flex-col h-[80%]'>
        <DialogHeader>
          <DialogTitle>Manage Models</DialogTitle>
          <DialogDescription>
            You can manage your models here. Add, edit, or remove models as
            needed.
          </DialogDescription>
        </DialogHeader>
        <div className='flex h-full flex-col gap-2 min-h-0'>
          <div className='flex flex-row items-center gap-1'>
            <Input
              placeholder='Filter models...'
              className='flex-1'
              value={filterModel}
              onChange={handleInputChange}
            ></Input>
          </div>
          <Tabs
            activationMode='automatic'
            value={filterTag}
            onValueChange={(value) => setFilterTag(value)}
            className='w-full h-full flex-1 min-h-0 flex flex-col'
          >
            <TabsList className='flex-shrink-0'>
              <TabsTrigger value='all'>All</TabsTrigger>
              {tags.map((tag) => (
                <TabsTrigger key={tag.value} value={tag.value}>
                  {tag.text}
                </TabsTrigger>
              ))}
            </TabsList>
            <ScrollArea className='flex-1 h-full min-h-0'>
              <ModelTable
                filterModel={filterModel}
                filterTag={filterTag}
                operation={operation}
              />
            </ScrollArea>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  );
}
