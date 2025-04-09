import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import useVendors, { FilterProps } from '../data/vendors';
import { ModelInfo } from '@/services/llm';

export type ModelsCommandProps = React.ComponentProps<typeof Command> & {
  onSelect?: (value: string) => void;
  onSelectModel?: (modelInfo: ModelInfo) => void;
} & FilterProps;

const ModelsCommand: React.FC<ModelsCommandProps> = ({
  tags,
  vendor,
  ...props
}) => {
  const vendors = useVendors({ tags, vendor });
  return (
    <Command
      className='rounded-lg border shadow-md md:min-w-[450px]'
      {...props}
    >
      <CommandInput placeholder='Type a command or search...' />
      <CommandList>
        {vendors.length === 0 && <CommandEmpty />}

        {vendors.map((vendor, index) => {
          return (
            <CommandGroup
              key={vendor.name}
              heading={
                <div className='flex flex-row items-center gap-2'>
                  <vendor.icon /> <span>{vendor.name}</span>
                </div>
              }
            >
              {vendor.models.map((model) => {
                return (
                  <CommandItem
                    key={model.name}
                    value={model.name}
                    className='cursor-pointer'
                    onSelect={(value) => {
                      // 当选择项目时调用 onSelect 并传递值
                      props.onSelect?.(value);
                      props.onSelectModel?.(model);
                    }}
                  >
                    <div className='flex flex-row items-center gap-1'>
                      <vendor.icon />
                      <span className='text-sm text-foreground'>
                        {model.name}
                      </span>
                    </div>
                  </CommandItem>
                );
              })}
              {index > 0 && <CommandSeparator />}
            </CommandGroup>
          );
        })}
      </CommandList>
    </Command>
  );
};

export default ModelsCommand;
