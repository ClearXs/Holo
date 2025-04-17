import { CalendarIcon, Cross2Icon } from '@radix-ui/react-icons';
import { Table } from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DataTableViewOptions } from '../components/data-table-view-options';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { CBEVentType } from '@/services/cost';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import { Calendar } from '@/components/ui/calendar';
import { DateRange } from 'react-day-picker';

interface DataTableToolbarProps<TData> {
  table: Table<TData>;
}

export function DataTableToolbar<TData>({
  table,
}: DataTableToolbarProps<TData>) {
  const isFiltered = table.getState().columnFilters.length > 0;

  const date = table.getColumn('create_at')?.getFilterValue() as DateRange;

  return (
    <div className='flex items-center justify-between'>
      <div className='flex flex-1 flex-col-reverse items-start gap-y-2 sm:flex-row sm:items-center sm:space-x-2'>
        <Select
          value={
            (table.getColumn('event_type')?.getFilterValue() as string) ?? ''
          }
          onValueChange={(value) =>
            table.getColumn('event_type')?.setFilterValue(value)
          }
        >
          <SelectTrigger className='h-8 w-[150px] lg:w-[250px]'>
            {table.getColumn('event_type')?.getFilterValue() ||
              'select event type'}
          </SelectTrigger>
          <SelectContent>
            {Object.values(CBEVentType).map((event) => {
              return (
                <SelectItem key={event} value={event}>
                  {event}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id='date'
              variant={'outline'}
              className={cn(
                'w-[300px] justify-start text-left font-normal',
                !date && 'text-muted-foreground'
              )}
            >
              <CalendarIcon />
              {date?.from ? (
                date.to ? (
                  <>
                    {format(date.from, 'yyyy-MM-dd HH:mm:ss')} -{' '}
                    {format(date.to, 'yyyy-MM-dd HH:mm:ss')}
                  </>
                ) : (
                  format(date.from, 'yyyy-MM-dd HH:mm:ss')
                )
              ) : (
                <span>select create time range</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className='w-auto p-0' align='start'>
            <Calendar
              initialFocus
              mode='range'
              selected={
                (table.getColumn('create_at')?.getFilterValue() as DateRange) ??
                undefined
              }
              onSelect={(date) =>
                table.getColumn('create_at')?.setFilterValue(date)
              }
              numberOfMonths={2}
            />
          </PopoverContent>
        </Popover>
        <div className='flex gap-x-2'></div>
        {isFiltered && (
          <Button
            variant='ghost'
            onClick={() => table.resetColumnFilters()}
            className='h-8 px-2 lg:px-3'
          >
            Reset
            <Cross2Icon className='ml-2 h-4 w-4' />
          </Button>
        )}
      </div>
      <DataTableViewOptions table={table} />
    </div>
  );
}
