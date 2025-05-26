'use client';

import { useEffect } from 'react';
import SchemaBuilder from './graph-schema-builder';
import SchemaTable from './graph-schema-table';
import useSchemaStore from './store';

type SchemaProps = {
  knowledge_id: string;
};

export default function GraphSchema({ knowledge_id }: SchemaProps) {
  const schemaStore = useSchemaStore();

  useEffect(() => {
    return () => {
      schemaStore.setMode('table');
    };
  }, []);

  return schemaStore.mode === 'table' ? (
    <SchemaTable knowledge_id={knowledge_id} />
  ) : (
    <SchemaBuilder knowledgeId={knowledge_id} />
  );
}
