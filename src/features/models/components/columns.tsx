import { ColumnDef } from '@tanstack/react-table';
import { DataTableColumnHeader } from './data-table-column-header';
import useLLMApi, { ModelInfo } from '@/services/llm';
import dayjs from 'dayjs';
import useVendors from '../data/vendors';
import { CheckIcon, ChevronsUpDown, InfoIcon, Plus, X } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import useModelStore from '@/store/model';
import { cn } from '@/lib/utils';
import { IconInfoCircleFilled } from '@tabler/icons-react';

const useColumns = () => {
  const vendors = useVendors({});

  const llmApi = useLLMApi();
  const models = useModelStore((state) => state.models);
  const setModels = useModelStore((state) => state.setModels);
  const modelTags = useModelStore((state) => state.tags);

  const [tagDropdownOpen, setTagDropdownOpen] = useState<
    Record<string, boolean>
  >({});
  const toggleTagDropdown = (itemId: string, isOpen: boolean) => {
    setTagDropdownOpen({
      ...tagDropdownOpen,
      [itemId]: isOpen,
    });
  };

  const columns: ColumnDef<ModelInfo>[] = [
    {
      accessorKey: 'name',
      header: () => <span>name</span>,
      enableResizing: true,
      cell: ({ row }) => {
        return (
          <div className='flex flex-row gap-1 items-center'>
            <div className='block '>{row.getValue('name') || 'Unknown'}</div>
            <Tooltip>
              <TooltipTrigger>
                <InfoIcon size='18' />
              </TooltipTrigger>
              <TooltipContent>
                <p className='leading-7 [&:not(:first-child)]:mt-6'>
                  {row.original?.description}
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        );
      },
    },
    {
      accessorKey: 'vendor',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='vendor' />
      ),
      cell: ({ row }) => {
        const modelVendor = row.getValue('vendor');
        const vendor = vendors.find((v) => v.name === modelVendor);
        const name =
          vendor === undefined ? (
            <>
              <IconInfoCircleFilled />
              <span>choose vendor</span>
            </>
          ) : (
            <>
              {vendor.icon && <vendor.icon />}
              <span>{vendor.name}</span>
            </>
          );
        return (
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={!modelVendor ? 'destructive' : 'ghost'}
                role='combobox'
                className={cn(
                  'justify-between font-normal h-8',
                  !modelVendor && 'text-white'
                )}
              >
                {name}
                <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
              </Button>
            </PopoverTrigger>
            <PopoverContent className='w-[200px] p-0'>
              <Command>
                <CommandInput placeholder='search vendors...' />
                <CommandList>
                  <CommandEmpty>not found vendor</CommandEmpty>
                  <CommandGroup>
                    {vendors.map((vendor) => (
                      <CommandItem
                        key={vendor.name}
                        onSelect={() => {
                          const newModels = models.map((item) => {
                            if (item.id === row.original.id) {
                              return {
                                ...item,
                                vendor: vendor.name,
                              };
                            }
                            return item;
                          });
                          setModels(newModels);
                          llmApi.updateModelVendor(
                            row.original.id,
                            vendor.name
                          );
                        }}
                      >
                        <div
                          className={cn(
                            'mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                            modelVendor === name
                              ? 'bg-primary text-primary-foreground'
                              : 'opacity-50 [&_svg]:invisible'
                          )}
                        >
                          <CheckIcon className={cn('h-4 w-4')} />
                        </div>
                        <div className='flex flex-row gap-2'>
                          {vendor.icon && <vendor.icon />}
                          <span>{vendor.name}</span>
                        </div>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        );
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
    {
      accessorKey: 'tags',
      header: () => <span>tags</span>,
      cell: ({ row }) => {
        const tags: string[] = row.getValue('tags') || [];
        const id = row.original.id;
        return (
          <div className='flex flex-wrap gap-1.5 items-center"'>
            {tags.map((tag) => (
              <Badge
                key={tag}
                variant='secondary'
                className='flex items-center gap-1'
              >
                {tag}
                <Button
                  variant='ghost'
                  size='icon'
                  className='h-4 w-4 p-0 hover:bg-transparent'
                  onClick={() => {
                    const newModels = models.map((item) => {
                      if (item.id === id) {
                        return {
                          ...item,
                          tags: item.tags.filter((t) => t !== tag),
                        };
                      }
                      return item;
                    });
                    setModels(newModels);
                    llmApi.updateModelTags(
                      id,
                      tags.filter((t) => t !== tag)
                    );
                  }}
                >
                  <X className='h-3 w-3' />
                  <span className='sr-only'>移除标签</span>
                </Button>
              </Badge>
            ))}
            <Popover
              open={tagDropdownOpen[id]}
              onOpenChange={(open) => toggleTagDropdown(id, open)}
            >
              <PopoverTrigger asChild>
                <Button variant='outline' size='sm' className='h-7 px-2'>
                  <Plus className='h-3.5 w-3.5 mr-1' />
                  添加标签
                  <ChevronsUpDown className='h-3.5 w-3.5 ml-1 opacity-50' />
                </Button>
              </PopoverTrigger>
              <PopoverContent className='w-[200px] p-0' align='start'>
                <Command>
                  <CommandInput placeholder='search tags...' />
                  <CommandList>
                    <CommandEmpty>not found tags</CommandEmpty>
                    <CommandGroup>
                      {modelTags
                        .filter((tag) => !tags.includes(tag.value))
                        .map((tag) => (
                          <CommandItem
                            key={tag.text}
                            onSelect={() => {
                              toggleTagDropdown(id, false);
                              const newModels = models.map((item) => {
                                if (item.id === id) {
                                  return {
                                    ...item,
                                    tags: [...(item.tags || []), tag.value],
                                  };
                                }
                                return item;
                              });
                              setModels(newModels);
                              llmApi.updateModelTags(id, [...tags, tag.value]);
                            }}
                          >
                            <div className='flex flex-row gap-2 items-center'>
                              {tag.text}
                              <Tooltip>
                                <TooltipTrigger>
                                  <InfoIcon />
                                </TooltipTrigger>
                                <TooltipContent>
                                  {tag.description}
                                </TooltipContent>
                              </Tooltip>
                            </div>
                          </CommandItem>
                        ))}
                      {modelTags.filter((tag) => !tags.includes(tag.value))
                        .length === 0 && (
                        <CommandItem disabled>已添加所有可用标签</CommandItem>
                      )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        );
      },
    },
    {
      accessorKey: 'created',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title='created' />
      ),
      cell: ({ row }) => {
        const timestamp: string = row.getValue('created');
        if (timestamp) {
          try {
            // 处理 ISO 8601 格式的时间字符串
            const date = new Date(timestamp);
            return dayjs(date.getTime()).format('YYYY-MM-DD HH:mm:ss');
          } catch (e) {
            console.error('Date parsing error:', e);
            return String(timestamp);
          }
        } else {
          return timestamp;
        }
      },
      filterFn: (row, id, value) => {
        return value.includes(row.getValue(id));
      },
    },
  ];

  return columns;
};

export default useColumns;
