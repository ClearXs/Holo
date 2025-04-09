'use client';

import ContentSection from '../components/content-section';
import ProfileForm from './server-form';

export default function SettingsServer() {
  return (
    <ContentSection
      title='Server'
      desc='Configures the environment, including endpoints, authentication, and data directories for optimal operation.'
    >
      <ProfileForm />
    </ContentSection>
  );
}
