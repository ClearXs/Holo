export type FieldType = {
  id: string;
  name: string;
  type: string;
  required: boolean;
  default?: string;
  description?: string;
  format?: string;
  minimum?: string;
  maximum?: string;
  minLength?: string;
  maxLength?: string;
  pattern?: string;
  enum?: string;
  parentId?: string;
  level: number;
  isExpanded?: boolean;
  children?: FieldType[];
};

export const JSON_SCHEMA_TYPES = [
  'string',
  'number',
  'integer',
  'boolean',
  'array',
  'object',
  'null',
];

export const STRING_FORMATS = [
  { value: 'none', label: 'No format' },
  { value: 'date', label: 'date' },
  { value: 'date-time', label: 'date-time' },
  { value: 'time', label: 'time' },
  { value: 'email', label: 'email' },
  { value: 'uri', label: 'uri' },
  { value: 'uuid', label: 'uuid' },
  { value: 'ipv4', label: 'ipv4' },
  { value: 'ipv6', label: 'ipv6' },
  { value: 'hostname', label: 'hostname' },
];

export const generateJsonSchema = (
  schemaTitle: string,
  schemaDescription: string,
  fields: FieldType[]
) => {
  const schema: Record<string, any> = {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    title: schemaTitle,
  };

  if (schemaDescription) {
    schema.description = schemaDescription;
  }

  const buildProperties = (items: FieldType[]) => {
    const properties: Record<string, any> = {};
    const required: string[] = [];

    items.forEach((field) => {
      if (!field.name || field.name === 'items') return;

      const property: Record<string, any> = {
        type: field.type,
      };

      if (field.description) {
        property.description = field.description;
      }

      if (field.default !== undefined && field.default !== '') {
        try {
          if (field.type === 'string') {
            property.default = field.default;
          } else if (field.type === 'boolean') {
            property.default = field.default.toLowerCase() === 'true';
          } else if (field.type === 'number' || field.type === 'integer') {
            property.default = Number(field.default);
          } else {
            property.default = JSON.parse(field.default);
          }
        } catch {
          property.default = field.default;
        }
      }

      // Type-specific properties
      if (field.type === 'string') {
        if (field.format && field.format !== 'none')
          property.format = field.format;
        if (field.minLength)
          property.minLength = Number.parseInt(field.minLength);
        if (field.maxLength)
          property.maxLength = Number.parseInt(field.maxLength);
        if (field.pattern) property.pattern = field.pattern;
      }

      if (field.type === 'number' || field.type === 'integer') {
        if (field.minimum) property.minimum = Number(field.minimum);
        if (field.maximum) property.maximum = Number(field.maximum);
      }

      if (field.enum) {
        try {
          property.enum = field.enum.split(',').map((item) => item.trim());
        } catch {
          property.enum = [field.enum];
        }
      }

      // Handle nested objects
      if (field.type === 'object' && field.children) {
        const nested = buildProperties(field.children);
        if (Object.keys(nested.properties).length > 0) {
          property.properties = nested.properties;
          if (nested.required.length > 0) {
            property.required = nested.required;
          }
        }
      }

      // Handle arrays
      if (field.type === 'array' && field.children) {
        const itemsField = field.children.find((c) => c.name === 'items');
        if (itemsField) {
          if (itemsField.type === 'object' && itemsField.children) {
            const nested = buildProperties(itemsField.children);
            property.items = {
              type: 'object',
              properties: nested.properties,
            };
            if (nested.required.length > 0) {
              property.items.required = nested.required;
            }
          } else {
            property.items = { type: itemsField.type };
            if (itemsField.description) {
              property.items.description = itemsField.description;
            }
          }
        }
      }

      properties[field.name] = property;

      if (field.required) {
        required.push(field.name);
      }
    });

    return { properties, required };
  };

  const result = buildProperties(fields);
  schema.properties = result.properties;
  if (result.required.length > 0) {
    schema.required = result.required;
  }

  return JSON.stringify(schema, null, 2);
};

// Parse JSON and generate field structure
export const parseJsonToFields = (
  obj: any,
  parentId?: string,
  level = 0
): FieldType[] => {
  const fields: FieldType[] = [];

  if (Array.isArray(obj)) {
    // Handle array at root level
    const itemType = obj.length > 0 ? inferType(obj[0]) : 'string';
    const itemsField: FieldType = {
      id: `${parentId || 'root'}-items`,
      name: 'items',
      type: itemType,
      required: false,
      description: 'Array item type',
      parentId,
      level,
    };

    if (itemType === 'object' && obj.length > 0) {
      itemsField.children = parseJsonToFields(obj[0], itemsField.id, level + 1);
      itemsField.isExpanded = true;
    }

    fields.push(itemsField);
  } else if (typeof obj === 'object' && obj !== null) {
    // Handle object properties
    Object.entries(obj).forEach(([key, value]) => {
      const fieldType = inferType(value);
      const fieldId = `${parentId || 'root'}-${key}-${generateId()}`;

      const field: FieldType = {
        id: fieldId,
        name: key,
        type: fieldType,
        required: value !== null && value !== undefined,
        description: `${
          key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')
        }`,
        parentId,
        level,
      };

      // Add type-specific properties
      if (fieldType === 'string' && typeof value === 'string') {
        const format = detectFormat(value);
        if (format !== 'none') {
          field.format = format;
        }
        field.minLength = '1';
        field.maxLength = Math.max(100, value.length * 2).toString();
      } else if (fieldType === 'number' || fieldType === 'integer') {
        if (typeof value === 'number') {
          field.minimum = Math.min(0, value).toString();
          field.maximum = Math.max(value * 2, 100).toString();
        }
      } else if (fieldType === 'object') {
        field.children = parseJsonToFields(value, fieldId, level + 1);
        field.isExpanded = true;
      } else if (fieldType === 'array' && Array.isArray(value)) {
        const itemType = value.length > 0 ? inferType(value[0]) : 'string';
        const itemsField: FieldType = {
          id: `${fieldId}-items`,
          name: 'items',
          type: itemType,
          required: false,
          description: 'Array item type',
          parentId: fieldId,
          level: level + 1,
        };

        if (itemType === 'object' && value.length > 0) {
          itemsField.children = parseJsonToFields(
            value[0],
            itemsField.id,
            level + 2
          );
          itemsField.isExpanded = true;
        }

        field.children = [itemsField];
        field.isExpanded = true;
      }

      fields.push(field);
    });
  }

  return fields;
};

export const parseJsonToTitle = (jsonSchema: Record<string, any>) => {
  let inferredTitle = 'MySchema';
  if (
    typeof jsonSchema === 'object' &&
    jsonSchema !== null &&
    !Array.isArray(jsonSchema)
  ) {
    if (jsonSchema.title && typeof jsonSchema.title === 'string') {
      inferredTitle = jsonSchema.title;
    } else if (jsonSchema.name && typeof jsonSchema.name === 'string') {
      inferredTitle = `${jsonSchema.name}Schema`;
    } else if (jsonSchema.type && typeof jsonSchema.type === 'string') {
      inferredTitle = `${
        jsonSchema.type.charAt(0).toUpperCase() + jsonSchema.type.slice(1)
      }Schema`;
    } else {
      const keys = Object.keys(jsonSchema);
      if (keys.includes('id') && keys.includes('name')) {
        inferredTitle = 'EntitySchema';
      } else if (keys.includes('email')) {
        inferredTitle = 'UserSchema';
      } else if (keys.includes('product') || keys.includes('price')) {
        inferredTitle = 'ProductSchema';
      } else if (keys.length > 0) {
        // 使用第一个字段名作为基础
        const firstKey = keys[0];
        inferredTitle = `${
          firstKey.charAt(0).toUpperCase() + firstKey.slice(1)
        }Schema`;
      }
    }
    return inferredTitle;
  } else if (Array.isArray(jsonSchema)) {
    return 'ArraySchema';
  }
  return '';
};

export const parseJsonToDescription = (jsonSchema: Record<string, any>) => {
  let inferredDescription = '';

  if (
    typeof jsonSchema === 'object' &&
    jsonSchema !== null &&
    !Array.isArray(jsonSchema)
  ) {
    if (jsonSchema.description && typeof jsonSchema.description === 'string') {
      inferredDescription = jsonSchema.description;
    } else {
      const keys = Object.keys(jsonSchema);
      const keyCount = keys.length;
      inferredDescription = `Schema with ${keyCount} properties: ${keys
        .slice(0, 3)
        .join(', ')}${keyCount > 3 ? '...' : ''}`;
    }
    return inferredDescription;
  } else if (Array.isArray(jsonSchema)) {
    return `Schema for array with ${jsonSchema.length} items`;
  } else {
    return '';
  }
};

// Detect string format
export const detectFormat = (value: string): string => {
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) return 'date-time';
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'date';
  if (/^\d{2}:\d{2}:\d{2}$/.test(value)) return 'time';
  if (/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(value)) return 'email';
  if (/^https?:\/\//.test(value)) return 'uri';
  if (
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value
    )
  )
    return 'uuid';
  if (/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(value)) return 'ipv4';
  return 'none';
};

// Infer type from value
export const inferType = (value: any): string => {
  if (value === null) return 'null';
  if (typeof value === 'boolean') return 'boolean';
  if (typeof value === 'number') {
    return Number.isInteger(value) ? 'integer' : 'number';
  }
  if (typeof value === 'string') {
    // Try to detect common formats
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return 'string'; // date format detected
    if (/^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(value)) return 'string'; // email format detected
    return 'string';
  }
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return 'object';
  return 'string';
};

export const generateId = () => Math.random().toString(36).substr(2, 9);
