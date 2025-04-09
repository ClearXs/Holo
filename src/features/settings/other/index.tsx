'use client';

import ContentSection from '../components/content-section';
import ProfileForm from './other-form';

export default function SettingsOther() {
  return (
    <ContentSection title='Other' desc='Configures the langfuse'>
      <ProfileForm />
    </ContentSection>
  );
}
