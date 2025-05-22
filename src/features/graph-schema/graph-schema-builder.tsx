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
import { Trash2, Plus, Save, Loader2 } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { IconArrowLeft } from '@tabler/icons-react';
import useGraphSchemaApi, { EntityColumnSchema } from '@/services/graph-schema';
import useSchemaStore from './store';
import { toast } from '@/hooks/use-toast';
import useKnowledgeStore from '@/store/knowledge';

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

export default function GraphSchemaBuilder() {
  const { setMode, currentRow } = useSchemaStore();
  const knowledgeStore = useKnowledgeStore();

  const [modelName, setModelName] = useState(
    currentRow?.graph_schema?.model_name || ''
  );
  const [fields, setColumns] = useState<EntityColumnSchema[]>(
    currentRow?.graph_schema?.columns || []
  );
  const [errors, setErrors] = useState({
    modelName: false,
    columns: {} as Record<number, { name: boolean; column_type: boolean }>,
  });

  const graphSchemaApi = useGraphSchemaApi();

  const [loading, setLoading] = useState<boolean>(false);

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

    // Remove errors for this column
    const newErrors = { ...errors };
    delete newErrors.columns[index];
    setErrors(newErrors);
  };

  const updateColumn = (index: number, field: Partial<EntityColumnSchema>) => {
    const newColumns = [...fields];
    newColumns[index] = { ...newColumns[index], ...field };
    setColumns(newColumns);

    // Reset field-specific errors when updating
    if (field.name !== undefined || field.column_type !== undefined) {
      const newErrors = { ...errors };
      if (!newErrors.columns[index]) {
        newErrors.columns[index] = { name: false, column_type: false };
      }

      if (field.name !== undefined) {
        newErrors.columns[index].name = false;
      }
      if (field.column_type !== undefined) {
        newErrors.columns[index].column_type = false;
      }

      setErrors(newErrors);
    }
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {
      modelName: false,
      columns: {} as Record<number, { name: boolean; column_type: boolean }>,
    };

    // Validate model name
    if (!modelName.trim()) {
      newErrors.modelName = true;
      isValid = false;
    }

    // Validate columns
    fields.forEach((field, index) => {
      newErrors.columns[index] = {
        name: false,
        column_type: false,
      };

      if (!field.name.trim()) {
        newErrors.columns[index].name = true;
        isValid = false;
      }

      if (!field.column_type) {
        newErrors.columns[index].column_type = true;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleSave = () => {
    if (validateForm()) {
      setLoading(true);

      if (currentRow != undefined) {
        graphSchemaApi
          .update({
            id: currentRow.id,
            graph_schema: { model_name: modelName, columns: fields },
          })
          .then((res) => {
            if (res.code === 200) {
              setMode('table');
            } else {
              toast({
                title: 'Update error',
                description: res.msg,
                variant: 'destructive',
              });
            }
          })
          .finally(() => setLoading(false));
      } else {
        graphSchemaApi
          .save({
            knowledge_id: knowledgeStore.knowledge!.id,
            graph_schema: { model_name: modelName, columns: fields },
          })
          .then((res) => {
            if (res.code === 200) {
              setMode('table');
            } else {
              toast({
                title: 'Save error',
                description: res.msg,
                variant: 'destructive',
              });
            }
          })
          .finally(() => {
            setLoading(false);
          });
      }
    } else {
      toast({
        title: 'Validation Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
    }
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
          <Button className='ml-auto' onClick={handleSave} disabled={loading}>
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <Save />
            )}
            Save & Update
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className='space-y-6'>
        <div className='space-y-2'>
          <Label htmlFor='model-name' className='flex'>
            Model Name{' '}
            <span className='text-[hsl(var(--destructive))] ml-1'>*</span>
          </Label>
          <Input
            id='model-name'
            value={modelName}
            onChange={(e) => {
              setModelName(e.target.value);
              setErrors((prev) => ({ ...prev, modelName: false }));
            }}
            placeholder='Enter model name'
            className={
              errors.modelName
                ? 'border-[hsl(var(--destructive))] focus:ring-[hsl(var(--destructive))]'
                : ''
            }
          />
          {errors.modelName && (
            <p className='text-sm text-[hsl(var(--destructive))]'>
              Model name is required
            </p>
          )}
        </div>

        <div className='space-y-4'>
          <div className='flex justify-between items-center'>
            <Label>Column List</Label>
            <Button variant='outline' size='sm' onClick={addColumn}>
              <Plus className='h-4 w-4 mr-1' /> Add Column
            </Button>
          </div>

          <div className='border rounded-md'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    Column Name{' '}
                    <span className='text-[hsl(var(--destructive))]'>*</span>
                  </TableHead>
                  <TableHead>
                    Type{' '}
                    <span className='text-[hsl(var(--destructive))]'>*</span>
                  </TableHead>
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
                        className={`w-full ${
                          errors.columns[index]?.name
                            ? 'border-[hsl(var(--destructive))] focus:ring-[hsl(var(--destructive))]'
                            : ''
                        }`}
                      />
                      {errors.columns[index]?.name && (
                        <p className='text-xs text-[hsl(var(--destructive))] mt-1'>
                          Required
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Select
                        value={field.column_type}
                        onValueChange={(value) =>
                          updateColumn(index, { column_type: value })
                        }
                      >
                        <SelectTrigger
                          className={`w-full ${
                            errors.columns[index]?.column_type
                              ? 'border-[hsl(var(--destructive))] focus:ring-[hsl(var(--destructive))]'
                              : ''
                          }`}
                        >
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
                      {errors.columns[index]?.column_type && (
                        <p className='text-xs text-[hsl(var(--destructive))] mt-1'>
                          Required
                        </p>
                      )}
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
    </Card>
  );
}
