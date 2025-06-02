import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { cn } from '@/lib/utils';
import useLLMApi, { ModelInfo, Vendor } from '@/services/llm';
import useModelStore from '@/store/model';
import { isFunction } from 'lodash';
import { useState } from 'react';

export type ModelCardProps = {
  model: ModelInfo;
  vendor?: Vendor;
  operation?: React.ReactNode | ((model: ModelInfo) => React.ReactNode);
};

export default function ModelCard({
  model,
  vendor,
  operation,
}: ModelCardProps) {
  const [tempModel, setTempModel] = useState<ModelInfo>(model);
  const models = useModelStore((state) => state.models);
  const setModels = useModelStore((state) => state.setModels);
  const tags = useModelStore((state) => state.tags);
  const llmApi = useLLMApi();

  const updateTag = (tags: string[]) => {
    const newModel = { ...model, tags };
    const newModels = models.map((m) => {
      if (m.id === model.id) {
        return newModel;
      }
      return m;
    });
    setModels(newModels);
    setTempModel(newModel);
    llmApi.updateModelTags(model.id, tags);
  };

  return (
    <Card>
      <CardContent className='p-2 flex flex-row items-center'>
        <div
          className='mr-2'
          style={{
            backgroundImage: `url(${vendor?.icon})`,
            backgroundSize: 'cover',
            width: '18px',
            height: '18px',
            borderRadius: '50%',
          }}
          aria-label={`${vendor?.icon} logo`}
        />
        <HoverCard>
          <HoverCardTrigger asChild>
            <Button
              variant='link'
              className='text-sm text-muted-foreground px-0'
            >
              {tempModel.name}
            </Button>
          </HoverCardTrigger>
          <HoverCardContent className='w-96'>
            <h4 className='font-semibold'>{tempModel.name}</h4>
            <p className='text-sm text-muted-foreground'>
              {tempModel.description}
            </p>
          </HoverCardContent>
        </HoverCard>
        <div className='mx-1 flex flex-row items-center gap-1'>
          {tags.map((tag) => {
            const Icon = tag.icon;
            return (
              <HoverCard key={tag.value}>
                <HoverCardTrigger asChild>
                  <Badge
                    variant='secondary'
                    className='h-6 w-6 rounded-full px-1 font-mono cursor-pointer'
                    onClick={() => {
                      const newTags = tempModel.tags?.includes(tag.value)
                        ? tempModel.tags?.filter((t) => t !== tag.value)
                        : [...(tempModel.tags || []), tag.value];
                      updateTag(newTags);
                    }}
                  >
                    <Icon
                      className={cn('h-4 w-4')}
                      style={{
                        color: tempModel.tags?.includes(tag.value)
                          ? tag.color
                          : '',
                      }}
                    />
                  </Badge>
                </HoverCardTrigger>
                <HoverCardContent className='w-80'>
                  <div className='p-2'>
                    <h4 className='font-semibold'>{tag.text}</h4>
                    <p className='text-sm text-muted-foreground'>
                      {tag.description}
                    </p>
                  </div>
                </HoverCardContent>
              </HoverCard>
            );
          })}
        </div>

        {operation && (
          <div className='ml-auto'>
            {isFunction(operation) ? operation(model) : operation}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
