import { ModelInfo, Vendor } from '@/services/llm';
import useModelStore from '@/store/model';
import { useMemo } from 'react';

export type VendorModels = Omit<Vendor, 'icon'> & {
  icon?: React.ComponentType<{ className?: string }>;
  models: ModelInfo[];
};

const useVendors = () => {
  const vendorList = useModelStore((state) => state.vendors);
  const modelList = useModelStore((state) => state.models);

  const vendors = useMemo<VendorModels[]>(() => {
    return vendorList.map((vendor) => {
      const IconComponent: React.ComponentType<{ className?: string }> = ({
        className,
      }) => (
        <div
          style={{
            backgroundImage: `url(${vendor.icon})`,
            backgroundSize: 'cover',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
          }}
          className={className}
          aria-label={`${vendor.icon} logo`}
        />
      );

      return {
        ...vendor,
        icon: IconComponent,
        models: modelList.filter((model) => model.vendor === vendor.name),
      };
    });
  }, [vendorList, modelList]);

  return vendors;
};

export default useVendors;
