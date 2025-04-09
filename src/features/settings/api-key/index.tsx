'use client';

import Vendors from '@/features/vendors/Vendors';
import ContentSection from '../components/content-section';
import useModelStore from '@/store/model';

export default function SettingsApiKey() {
  const vendors = useModelStore((state) => state.vendors);

  return (
    <div className='w-full'>
      <ContentSection title='ApiKey' desc='Configures LLM Vendor Api Key'>
        <Vendors vendors={vendors} />
      </ContentSection>
    </div>
  );
}
