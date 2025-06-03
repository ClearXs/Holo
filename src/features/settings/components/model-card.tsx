import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import useLLMApi, { ModelInfo, Vendor } from '@/services/llm';
import useModelStore from '@/store/model';
import { IconCheck, IconEdit, IconMinus, IconX } from '@tabler/icons-react';
import { isFunction } from 'lodash';
import { useState } from 'react';

export type ModelCardProps = {
  status: 'edit' | 'view' | 'add';
  model?: ModelInfo;
  vendor?: Vendor;
  operation?: React.ReactNode | ((model: ModelInfo) => React.ReactNode);
  onAddCancel?: () => void;
  onAddAfter?: (model: ModelInfo) => void;
  onEditAfter?: (model: ModelInfo) => void;
  onDeleteAfter?: (model: ModelInfo) => void;
};

export default function ModelCard({
  status = 'view',
  model,
  vendor,
  operation,
  onAddCancel,
  onAddAfter,
  onEditAfter,
  onDeleteAfter,
}: ModelCardProps) {
  const [tempModel, setTempModel] = useState<ModelInfo | undefined>(model);
  const models = useModelStore((state) => state.models);
  const setModels = useModelStore((state) => state.setModels);
  const tags = useModelStore((state) => state.tags);
  const llmApi = useLLMApi();
  const [isEdit, setEdit] = useState<boolean>(status === 'add');

  const updateTag = (tags: string[]) => {
    if (model === undefined) {
      return;
    }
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
        {isEdit === true ? (
          <Input
            className='w-48'
            value={tempModel?.name}
            onChange={(e) =>
              setTempModel({ ...(tempModel || {}), name: e.target.value })
            }
          />
        ) : (
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button
                variant='link'
                className='text-sm text-muted-foreground px-0'
              >
                {tempModel?.name}
              </Button>
            </HoverCardTrigger>
            <HoverCardContent className='w-96'>
              <h4 className='font-semibold'>{tempModel?.name}</h4>
              <p className='text-sm text-muted-foreground'>
                {tempModel?.description}
              </p>
            </HoverCardContent>
          </HoverCard>
        )}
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
                      const newTags = tempModel?.tags?.includes(tag.value)
                        ? tempModel?.tags?.filter((t) => t !== tag.value)
                        : [...(tempModel?.tags || []), tag.value];
                      updateTag(newTags);
                    }}
                  >
                    <Icon
                      className={cn('h-4 w-4')}
                      style={{
                        color: tempModel?.tags?.includes(tag.value)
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

        <div className='ml-auto flex flex-row items-center gap-1'>
          {operation && (isFunction(operation) ? operation(model!) : operation)}
          {status === 'edit' && !isEdit && (
            <>
              <Button
                size='sm'
                variant='ghost'
                className='px-2'
                onClick={() => setEdit(true)}
              >
                <IconEdit />
              </Button>
              <Button size='sm' variant='destructive' className='px-2'>
                <IconMinus />
              </Button>
            </>
          )}
          {(status === 'add' || isEdit) && (
            <>
              <Button size='sm' variant='ghost' className='px-2'>
                <IconCheck />
              </Button>
              <Button
                size='sm'
                variant='ghost'
                className='px-2'
                onClick={() => {
                  setEdit(false);
                  onAddCancel?.();
                }}
              >
                <IconX />
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
