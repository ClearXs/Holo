'use client';

import ContentSection from '../components/content-section';
import PromptsForm from './prompts-form';

export default function SettingsPrompts() {
  return (
    <ContentSection title='Default Prompts' desc='Configures system prompts'>
      <PromptsForm />
    </ContentSection>
  );
}
