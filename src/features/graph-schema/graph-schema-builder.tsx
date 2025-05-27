'use client';

import { useEffect, useState } from 'react';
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
import {
  Trash2,
  Plus,
  ChevronRight,
  ChevronDown,
  Loader2,
  Save,
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { IconArrowLeft } from '@tabler/icons-react';
import useGraphSchemaStore from './store';
import {
  FieldType,
  generateId,
  generateJsonSchema,
  JSON_SCHEMA_TYPES,
  parseJsonToDescription,
  parseJsonToFields,
  parseJsonToTitle,
  STRING_FORMATS,
} from './json-schema';
import PreviewJsonSchemaDialog from './components/preview-json-scheam-dialog';
import ExtractionJsonSchemaDialog from './components/extraction-json-schema-dialog';
import ImportJsonSchemaDialog from './components/import-json-schema-dialog';
import { toast } from '@/hooks/use-toast';
import useGraphSchemaApi from '@/services/graph-schema';
import { ScrollArea } from '@/components/ui/scroll-area';
import { isEmpty } from 'lodash';

export type Props = {
  knowledgeId: string;
};

export default function GraphSchemaBuilder({ knowledgeId }: Props) {
  const graphSchemaStore = useGraphSchemaStore();
  const graphSchema = useGraphSchemaStore((state) => state.currentRow);
  const graphSchemaApi = useGraphSchemaApi();

  const [schemaTitle, setSchemaTitle] = useState('');
  const [schemaDescription, setSchemaDescription] = useState('');
  const [fields, setFields] = useState<FieldType[]>([]);
  const [loading, setLoading] = useState(false);
  const [tempJsonSchema, setTempJsonSchema] = useState<
    Record<string, any> | undefined
  >(undefined);

  const [openImport, setOpenImport] = useState<boolean>(false);

  useEffect(() => {
    if (graphSchema !== undefined) {
      handleJsonSchemaImport(graphSchema.graph_schema || {});
    }
  }, []);

  const addField = (parentId?: string, level = 0) => {
    const newField: FieldType = {
      id: generateId(),
      name: '',
      type: 'string',
      required: true,
      parentId,
      level,
    };

    if (parentId) {
      setFields((prev) => {
        const updated = [...prev];
        const addToParent = (items: FieldType[]): FieldType[] => {
          return items.map((item) => {
            if (item.id === parentId) {
              return {
                ...item,
                children: [...(item.children || []), newField],
                isExpanded: true,
              };
            }
            if (item.children) {
              return {
                ...item,
                children: addToParent(item.children),
              };
            }
            return item;
          });
        };
        return addToParent(updated);
      });
    } else {
      setFields((prev) => [...prev, newField]);
    }
  };

  const removeField = (fieldId: string) => {
    setFields((prev) => {
      const removeFromTree = (items: FieldType[]): FieldType[] => {
        return items
          .filter((item) => item.id !== fieldId)
          .map((item) => ({
            ...item,
            children: item.children ? removeFromTree(item.children) : undefined,
          }));
      };
      return removeFromTree(prev);
    });
  };

  const updateField = (fieldId: string, updates: Partial<FieldType>) => {
    setFields((prev) => {
      const updateInTree = (items: FieldType[]): FieldType[] => {
        return items.map((item) => {
          if (item.id === fieldId) {
            const updated = { ...item, ...updates };
            // If type changes to object or array, add default children
            if (updates.type === 'object' && !item.children) {
              updated.children = [
                {
                  id: `${fieldId}-prop1`,
                  name: '',
                  type: 'string',
                  required: false,
                  description: '',
                  parentId: fieldId,
                  level: item.level + 1,
                },
              ];
              updated.isExpanded = true;
            } else if (updates.type === 'array' && !item.children) {
              updated.children = [
                {
                  id: `${fieldId}-items`,
                  name: 'items',
                  type: 'string',
                  required: false,
                  description: 'Array item type',
                  parentId: fieldId,
                  level: item.level + 1,
                },
              ];
              updated.isExpanded = true;
            } else if (updates.type !== 'object' && updates.type !== 'array') {
              updated.children = undefined;
              updated.isExpanded = undefined;
            }
            return updated;
          }
          if (item.children) {
            return {
              ...item,
              children: updateInTree(item.children),
            };
          }
          return item;
        });
      };
      return updateInTree(prev);
    });
  };

  const toggleExpanded = (fieldId: string) => {
    setFields((prev) => {
      const updateInTree = (items: FieldType[]): FieldType[] => {
        return items.map((item) => {
          if (item.id === fieldId) {
            return { ...item, isExpanded: !item.isExpanded };
          }
          if (item.children) {
            return {
              ...item,
              children: updateInTree(item.children),
            };
          }
          return item;
        });
      };
      return updateInTree(prev);
    });
  };

  const flattenFields = (items: FieldType[]): FieldType[] => {
    const result: FieldType[] = [];
    items.forEach((item) => {
      result.push(item);
      if (item.children && item.isExpanded) {
        result.push(...flattenFields(item.children));
      }
    });
    return result;
  };

  const handleJsonSchemaImport = (jsonSchema: Record<string, any>) => {
    try {
      const inferredTitle = parseJsonToTitle(jsonSchema);
      const inferredDescription = parseJsonToDescription(jsonSchema);
      setSchemaTitle(inferredTitle);
      setSchemaDescription(inferredDescription);

      if (
        typeof jsonSchema === 'object' &&
        jsonSchema !== null &&
        !Array.isArray(jsonSchema)
      ) {
        if (
          jsonSchema.properties &&
          typeof jsonSchema.properties === 'object'
        ) {
          const newFields = parseJsonToFields(jsonSchema.properties);
          setFields(newFields);
        }
      }

      if (!isEmpty(tempJsonSchema)) {
        setTempJsonSchema(undefined);
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Invalid JSON schema',
      });
    }
  };

  const handleSaveChanges = () => {
    const jsonSchema = generateJsonSchema(
      schemaTitle,
      schemaDescription,
      fields
    );

    setLoading(true);

    if (!graphSchema) {
      graphSchemaApi
        .save({
          graph_schema: JSON.parse(jsonSchema),
          knowledge_id: knowledgeId,
        })
        .then((res) => {
          if (res.code === 200) {
            toast({ title: 'Graph Schema Save Successfully' });
            graphSchemaStore.setMode('table');
          } else {
            toast({
              title: 'Graph Schema Save Failed',
              variant: 'destructive',
              content: res.msg,
            });
          }
        })
        .finally(() => setLoading(false));
    } else {
      graphSchemaApi
        .update({
          ...graphSchema,
          graph_schema: JSON.parse(jsonSchema),
        })
        .then((res) => {
          if (res.code === 200) {
            toast({ title: 'Graph Schema Update Successfully' });
            graphSchemaStore.setMode('table');
          } else {
            toast({
              title: 'Graph Schema Update Failed',
              variant: 'destructive',
              content: res.msg,
            });
          }
        })
        .finally(() => setLoading(false));
    }
  };

  const flatFields = flattenFields(fields);

  return (
    <Card className='shadow-md h-full flex flex-col'>
      <CardHeader>
        <CardTitle className='flex flex-row items-center'>
          <span className='flex flex-row items-center gap-2'>
            <IconArrowLeft
              className='cursor-pointer'
              onClick={() => graphSchemaStore.setMode('table')}
            />
            {graphSchemaStore.currentRow ? 'Edit' : 'Create'} Schema Information
          </span>
          <div className='ml-auto flex flex-row items-center space-x-2'>
            <ImportJsonSchemaDialog
              open={openImport}
              onOpenChange={setOpenImport}
              jsonSchema={tempJsonSchema}
              onJsonSchemaImport={handleJsonSchemaImport}
            />
            <ExtractionJsonSchemaDialog
              knowledgeId={knowledgeId}
              onJsonSchemaExtracted={(jsonSchema) => {
                setOpenImport(true);
                setTempJsonSchema(jsonSchema);
              }}
            />
            <PreviewJsonSchemaDialog
              schemaTitle={schemaTitle}
              schemaDescription={schemaDescription}
              fields={fields}
            />
            <Button size='sm' disabled={loading} onClick={handleSaveChanges}>
              {loading ? (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <Save />
              )}
              Save Changes
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <ScrollArea className='h-full'>
        <CardContent className='flex-1 flex flex-col space-y-4 min-h-0'>
          <div className='grid grid-cols-2 gap-4'>
            <div className='space-y-2'>
              <Label htmlFor='schema-title'>Schema Title</Label>
              <Input
                id='schema-title'
                value={schemaTitle}
                onChange={(e) => setSchemaTitle(e.target.value)}
                placeholder='Enter schema title'
              />
            </div>
            <div className='space-y-2'>
              <Label htmlFor='schema-description'>Schema Description</Label>
              <Input
                id='schema-description'
                value={schemaDescription}
                onChange={(e) => setSchemaDescription(e.target.value)}
                placeholder='Enter schema description (optional)'
              />
            </div>
          </div>
          <CardTitle className='flex justify-between items-center'>
            Field Definitions
            <Button variant='outline' size='sm' onClick={() => addField()}>
              <Plus className='h-4 w-4 mr-1' /> Add Field
            </Button>
          </CardTitle>

          <Table className='border rounded-sm'>
            <TableHeader>
              <TableRow>
                <TableHead>Field Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Required</TableHead>
                <TableHead>Default</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Constraints</TableHead>
                <TableHead className='w-[120px]'>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {flatFields.map((field) => (
                <TableRow key={field.id}>
                  <TableCell>
                    <div
                      className='flex items-center'
                      style={{ paddingLeft: `${field.level * 20}px` }}
                    >
                      {(field.type === 'object' || field.type === 'array') &&
                        field.children &&
                        field.children.length > 0 && (
                          <Button
                            variant='ghost'
                            size='sm'
                            className='p-0 h-4 w-4 mr-2'
                            onClick={() => toggleExpanded(field.id)}
                          >
                            {field.isExpanded ? (
                              <ChevronDown className='h-3 w-3' />
                            ) : (
                              <ChevronRight className='h-3 w-3' />
                            )}
                          </Button>
                        )}
                      <Input
                        value={field.name}
                        onChange={(e) =>
                          updateField(field.id, { name: e.target.value })
                        }
                        placeholder={
                          field.name === 'items'
                            ? 'items (array type)'
                            : 'Field name'
                        }
                        className='w-full'
                        disabled={field.name === 'items'}
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <Select
                      value={field.type}
                      onValueChange={(value) =>
                        updateField(field.id, { type: value })
                      }
                    >
                      <SelectTrigger className='w-full'>
                        <SelectValue placeholder='Select type' />
                      </SelectTrigger>
                      <SelectContent>
                        {JSON_SCHEMA_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className='text-center'>
                    <Checkbox
                      checked={field.required}
                      onCheckedChange={(checked) =>
                        updateField(field.id, {
                          required: checked === true,
                        })
                      }
                      className='mx-auto'
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={field.default || ''}
                      onChange={(e) =>
                        updateField(field.id, { default: e.target.value })
                      }
                      placeholder='Default value'
                      className='w-full'
                    />
                  </TableCell>
                  <TableCell>
                    <Input
                      value={field.description || ''}
                      onChange={(e) =>
                        updateField(field.id, {
                          description: e.target.value,
                        })
                      }
                      placeholder='Field description'
                      className='w-full'
                    />
                  </TableCell>
                  <TableCell>
                    <div className='space-y-1'>
                      {field.type === 'string' && (
                        <>
                          <Select
                            value={field.format || 'none'}
                            onValueChange={(value) =>
                              updateField(field.id, {
                                format: value === 'none' ? '' : value,
                              })
                            }
                          >
                            <SelectTrigger className='w-full text-xs'>
                              <SelectValue placeholder='Format' />
                            </SelectTrigger>
                            <SelectContent>
                              {STRING_FORMATS.map((format) => (
                                <SelectItem
                                  key={format.value}
                                  value={format.value}
                                >
                                  {format.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className='flex gap-1'>
                            <Input
                              value={field.minLength || ''}
                              onChange={(e) =>
                                updateField(field.id, {
                                  minLength: e.target.value,
                                })
                              }
                              placeholder='Min length'
                              className='w-full text-xs'
                              type='number'
                            />
                            <Input
                              value={field.maxLength || ''}
                              onChange={(e) =>
                                updateField(field.id, {
                                  maxLength: e.target.value,
                                })
                              }
                              placeholder='Max length'
                              className='w-full text-xs'
                              type='number'
                            />
                          </div>
                          <Input
                            value={field.pattern || ''}
                            onChange={(e) =>
                              updateField(field.id, {
                                pattern: e.target.value,
                              })
                            }
                            placeholder='Regex pattern'
                            className='w-full text-xs'
                          />
                        </>
                      )}
                      {(field.type === 'number' ||
                        field.type === 'integer') && (
                        <div className='flex gap-1'>
                          <Input
                            value={field.minimum || ''}
                            onChange={(e) =>
                              updateField(field.id, {
                                minimum: e.target.value,
                              })
                            }
                            placeholder='Minimum'
                            className='w-full text-xs'
                            type='number'
                          />
                          <Input
                            value={field.maximum || ''}
                            onChange={(e) =>
                              updateField(field.id, {
                                maximum: e.target.value,
                              })
                            }
                            placeholder='Maximum'
                            className='w-full text-xs'
                            type='number'
                          />
                        </div>
                      )}
                      <Input
                        value={field.enum || ''}
                        onChange={(e) =>
                          updateField(field.id, { enum: e.target.value })
                        }
                        placeholder='Enum values (comma separated)'
                        className='w-full text-xs'
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className='flex gap-1'>
                      {(field.type === 'object' ||
                        (field.type === 'array' && field.name !== 'items')) && (
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => addField(field.id, field.level + 1)}
                          className='flex-1'
                        >
                          <Plus className='h-3 w-3' />
                        </Button>
                      )}
                      <Button
                        variant='destructive'
                        size='sm'
                        onClick={() => removeField(field.id)}
                        className='flex-1'
                      >
                        <Trash2 className='h-3 w-3' />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {flatFields.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className='text-center py-4 text-gray-500'
                  >
                    No fields defined. Click "Add Field" to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
