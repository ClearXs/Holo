import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from '@/components/ui/hover-card';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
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
  const [tempModel, setTempModel] = useState<ModelInfo>(
    model || { vendor: vendor?.name }
  );
  const models = useModelStore((state) => state.models);
  const setModels = useModelStore((state) => state.setModels);
  const tags = useModelStore((state) => state.tags);
  const llmApi = useLLMApi();
  const [isEdit, setEdit] = useState<boolean>(status === 'add');

  const [loading, setLoading] = useState<boolean>(false);

  const [tempModelName, setTempModelName] = useState<string>(
    tempModel?.name || ''
  );

  const updateTag = (tags: string[]) => {
    if (status === 'add') {
      setTempModel({ ...(tempModel || {}), tags });
    } else if (model !== undefined) {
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
    }
  };

  const saveOrUpdateName = () => {
    if (status === 'add') {
      const newModel: ModelInfo = {
        ...tempModel,
        name: tempModelName,
      };
      setLoading(true);
      llmApi
        .addModel(newModel)
        .then((res) => {
          if (res.code === 200) {
            setModels([...models, res.data]);
            setTempModel(res.data);
            onAddAfter?.(res.data);
            setEdit(false);
          } else {
            toast({
              variant: 'destructive',
              title: 'Save Model Failed',
              description: res.msg,
            });
          }
        })
        .finally(() => setLoading(false));
    } else if (model !== undefined) {
      setLoading(true);
      llmApi
        .updateModelName(model.id, tempModelName)
        .then((res) => {
          if (res.code === 200) {
            const newModel = { ...model, name: tempModelName };
            const newModels = models.map((m) => {
              if (m.id === model.id) {
                return newModel;
              }
              return m;
            });
            setModels(newModels);
            setTempModel(newModel);
            onEditAfter?.(newModel);
            setEdit(false);
          } else {
            toast({
              variant: 'destructive',
              title: 'Update Model Name Failed',
              description: res.msg,
            });
          }
        })
        .finally(() => setLoading(false));
    }
  };

  const removeModel = () => {
    if (status !== 'edit') {
      return;
    }
    const id = model!.id;
    setLoading(true);
    llmApi
      .removeModel(id)
      .then((res) => {
        if (res.code === 200) {
          const newModels = models.filter((m) => m.id !== id);
          setModels(newModels);
          onDeleteAfter?.(model!);
        } else {
          toast({
            variant: 'destructive',
            title: 'Remove Model Failed',
            description: res.msg,
          });
        }
      })
      .finally(() => setLoading(false));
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
            disabled={loading}
            className='w-48'
            value={tempModelName}
            onChange={(e) => setTempModelName(e.target.value)}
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
                    className={cn(
                      'h-6 w-6 rounded-full px-1 font-mono',
                      loading ? 'cursor-not-allowed' : 'cursor-pointer'
                    )}
                    onClick={() => {
                      if (loading) return;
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
                disabled={loading}
                onClick={() => setEdit(true)}
              >
                <IconEdit />
              </Button>
              <Button
                size='sm'
                variant='ghost'
                className='px-2'
                disabled={loading}
                onClick={removeModel}
              >
                <IconMinus />
              </Button>
            </>
          )}
          {(status === 'add' || isEdit) && (
            <>
              <Button
                size='sm'
                variant='ghost'
                className='px-2'
                disabled={loading}
                onClick={saveOrUpdateName}
              >
                <IconCheck />
              </Button>
              <Button
                size='sm'
                variant='ghost'
                className='px-2'
                disabled={loading}
                onClick={() => {
                  setEdit(false);
                  onAddCancel?.();
                  setTempModelName(tempModel.name);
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
