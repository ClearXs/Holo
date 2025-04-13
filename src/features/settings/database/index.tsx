'use client';

import ContentSection from '../components/content-section';
import DatabaseForm from './database-form';

export default function SettingsDatabase() {
  return (
    <ContentSection
      title='Database'
      desc='Configures the PostgreSQL for relational data; Chroma for vector storage and similarity search.'
    >
      <DatabaseForm />
    </ContentSection>
  );
}
