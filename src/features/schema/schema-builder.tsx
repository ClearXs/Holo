'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash2, Plus } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ScrollArea } from '@radix-ui/react-scroll-area';
import { IconArrowLeft } from '@tabler/icons-react';
import { EntityColumnSchema } from '@/services/schema';
import useSchemaStore from './store';

const PYTHON_TYPES = [
  'str',
  'int',
  'float',
  'bool',
  'list',
  'dict',
  'tuple',
  'datetime',
  'date',
  'time',
  'UUID',
  'Any',
  'Optional[str]',
  'Optional[int]',
  'Optional[float]',
  'Optional[bool]',
  'List[str]',
  'List[int]',
  'Dict[str, Any]',
  'Union[str, int]',
];

export default function SchemaBuilder() {
  const { setMode, currentRow } = useSchemaStore();

  const [modelName, setModelName] = useState(
    currentRow?.graph_schema?.model_name || ''
  );
  const [fields, setColumns] = useState<EntityColumnSchema[]>(
    currentRow?.graph_schema?.columns || []
  );

  const addColumn = () => {
    setColumns([
      ...fields,
      { name: '', column_type: 'str', is_required: true },
    ]);
  };

  const removeColumn = (index: number) => {
    const newColumns = [...fields];
    newColumns.splice(index, 1);
    setColumns(newColumns);
  };

  const updateColumn = (index: number, field: Partial<EntityColumnSchema>) => {
    const newColumns = [...fields];
    newColumns[index] = { ...newColumns[index], ...field };
    setColumns(newColumns);
  };

  return (
    <Card className='shadow-md h-full'>
      <CardHeader>
        <CardTitle className='flex flex-row gap-2 items-center'>
          <IconArrowLeft
            className='cursor-pointer'
            onClick={() => setMode('table')}
          />
          <span>
            {currentRow === undefined ? 'Create' : 'Update'} Model Definition
          </span>
          <Button className='ml-auto'>Save & Update</Button>
        </CardTitle>
      </CardHeader>
      <ScrollArea>
        <CardContent className='space-y-6'>
          <div className='space-y-2'>
            <Label htmlFor='model-name'>Model Name</Label>
            <Input
              id='model-name'
              value={modelName}
              onChange={(e) => setModelName(e.target.value)}
              placeholder='Enter model name'
            />
          </div>

          <div className='space-y-4'>
            <div className='flex justify-between items-center'>
              <Label>Column List</Label>
              <Button variant='outline' size='sm' onClick={addColumn}>
                <Plus className='h-4 w-4 mr-1' /> Add Column
              </Button>
            </div>

            <div className='border rounded-md overflow-hidden'>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Column Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Required</TableHead>
                    <TableHead>Default Value</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className='w-[80px]'>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <Input
                          value={field.name}
                          onChange={(e) =>
                            updateColumn(index, { name: e.target.value })
                          }
                          placeholder='Column name'
                          className='w-full'
                        />
                      </TableCell>
                      <TableCell>
                        <Select
                          value={field.column_type}
                          onValueChange={(value) =>
                            updateColumn(index, { column_type: value })
                          }
                        >
                          <SelectTrigger className='w-full'>
                            <SelectValue placeholder='Select column_type' />
                          </SelectTrigger>
                          <SelectContent>
                            {PYTHON_TYPES.map((column_type) => (
                              <SelectItem key={column_type} value={column_type}>
                                {column_type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className='text-center'>
                        <Checkbox
                          checked={field.is_required}
                          onCheckedChange={(checked) =>
                            updateColumn(index, {
                              is_required: checked === true,
                            })
                          }
                          className='mx-auto'
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={field.default_value || ''}
                          onChange={(e) =>
                            updateColumn(index, {
                              default_value: e.target.value,
                            })
                          }
                          placeholder='Default value'
                          className='w-full'
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={field.description || ''}
                          onChange={(e) =>
                            updateColumn(index, { description: e.target.value })
                          }
                          placeholder='Column description'
                          className='w-full'
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          variant='destructive'
                          size='sm'
                          onClick={() => removeColumn(index)}
                          className='w-full'
                        >
                          <Trash2 className='h-4 w-4' />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {fields.length === 0 && (
                    <TableRow>
                      <TableCell
                        colSpan={6}
                        className='text-center py-4 text-gray-500'
                      >
                        No fields. Please click "Add Column" button to add one.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
