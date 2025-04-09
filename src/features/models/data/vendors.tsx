import { ModelInfo, Vendor } from '@/services/llm';
import useModelStore, { Tag } from '@/store/model';
import { useMemo } from 'react';

export type VendorModels = Omit<Vendor, 'icon'> & {
  icon?: React.ComponentType<{ className?: string }>;
  models: ModelInfo[];
};

export type Model = Omit<ModelInfo, 'tags'> & {
  tags: Tag[];
};

export type FilterProps = {
  vendor?: Vendor['name'];
  tags?: Tag[];
};

const useVendors = ({ tags = [], vendor }: FilterProps) => {
  const vendorList = useModelStore((state) => state.vendors);
  const modelList = useModelStore((state) => state.models);

  const vendors = useMemo<VendorModels[]>(() => {
    return vendorList
      .filter((vendorModel) => {
        if (vendor) {
          return vendorModel.name === vendor;
        }
        return true;
      })
      .map((vendor) => {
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
        const models = modelList.filter((model) => {
          // 检查供应商名称匹配
          const vendorMatch = model.vendor === vendor.name;

          if (tags.length === 0) {
            return vendorMatch;
          }

          const tagsMatch = tags.every((tag) =>
            (model.tags || []).includes(tag)
          );

          return vendorMatch && tagsMatch;
        });

        if (models.length === 0) {
          return undefined;
        }
        return {
          ...vendor,
          icon: IconComponent,
          models,
        };
      })
      .filter((vendor) => vendor !== undefined);
  }, [vendorList, modelList]);

  return vendors;
};

export default useVendors;
