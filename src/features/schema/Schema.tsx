'use client';

import { useEffect } from 'react';
import SchemaBuilder from './schema-builder';
import SchemaTable from './schema-table';
import useSchemaStore from './store';

type SchemaProps = {
  knowledge_id?: string;
};

export default function Schema({ knowledge_id }: SchemaProps) {
  const schemaStore = useSchemaStore();

  useEffect(() => {
    return () => {
      schemaStore.setMode('table');
    };
  }, []);

  return schemaStore.mode === 'table' ? (
    <SchemaTable knowledge_id={knowledge_id} />
  ) : (
    <SchemaBuilder />
  );
}
