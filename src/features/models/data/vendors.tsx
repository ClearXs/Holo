import { useLLM } from '@/context/llm-context';
import { ModelInfo } from '@/services/llm';
import { useMemo } from 'react';

export type Vendor = {
  name: string;
  icon?: React.ComponentType<{ className?: string }>;
  models: ModelInfo[];
};

const useVendors = () => {
  const llm = useLLM();

  const vendors = useMemo(() => {
    const vendors: Vendor[] = [];
    llm.modelInfos.forEach((model) => {
      const author = model.author;
      if (!vendors.map((vendor) => vendor.name).includes(author)) {
        const IconComponent: React.ComponentType<{ className?: string }> = ({
          className,
        }) => (
          <div
            style={{
              backgroundImage: `url(${model.endpoint?.provider_info?.icon?.url})`,
              backgroundSize: 'cover',
              width: '24px',
              height: '24px',
              borderRadius: '50%',
            }}
            className={className}
            aria-label={`${author} logo`}
          />
        );
        vendors.push({
          name: author,
          icon: IconComponent,
          models: [model],
        });
      } else {
        vendors.find((vendor) => vendor.name === author)?.models.push(model);
      }
    });
    return vendors;
  }, [llm.modelInfos]);

  return vendors;
};

export default useVendors;
