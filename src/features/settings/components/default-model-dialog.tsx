import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
} from '@/components/ui/dialog';
import {
  Form,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import ModelsCommand from '@/features/models/components/model-command';
import useConfigApi, { Config } from '@/services/config';
import { zodResolver } from '@hookform/resolvers/zod';
import { DialogTitle } from '@radix-ui/react-dialog';
import { ChevronDown, Loader2, Save } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { SettingsProps } from '../settings';
import { toast } from '@/hooks/use-toast';

export type Props = {
  open: boolean;
  openChange: (open: boolean) => void;
  config: Config;
  updateConfig: SettingsProps['updateConfig'];
};

const formSchema = z.object({
  model: z.string(),
  embeddings_model: z.string(),
  rerank_model: z.string(),
});

type DefaultModelForm = z.infer<typeof formSchema>;

export default function DefaultModelDialog({
  open,
  openChange,
  config,
  updateConfig,
}: Props) {
  const form = useForm<DefaultModelForm>({
    resolver: zodResolver(formSchema),
    values: {
      model: config?.model || 'gpt-4o',
      embeddings_model: config?.embeddings_model || '',
      rerank_model: config?.rerank_model || '',
    },
  });

  const [loading, setLoading] = useState<boolean>(false);
  const configApi = useConfigApi();

  const [chatModelPopoverOpen, setChatModelPopoverOpen] =
    useState<boolean>(false);
  const [embeddingsModelPopoverOpen, setEmbeddingsModelPopoverOpen] =
    useState<boolean>(false);
  const [rerankModelPopoverOpen, setRerankModelPopoverOpen] =
    useState<boolean>(false);

  async function onSubmit(data: DefaultModelForm) {
    const newConfig: Config = {
      ...config,
      model: data.model,
      embeddings_model: data.embeddings_model,
      rerank_model: data.rerank_model,
    };
    setLoading(true);
    configApi
      .write(newConfig)
      .then((res) => {
        if (res.code === 200) {
          toast({
            title: 'Configuration updated successfully!',
            description: 'Your default model settings have been saved.',
          });

          updateConfig(newConfig);
          openChange(false);
        } else {
          toast({
            title: 'Failed to update configuration.',
            description: res.msg,
            variant: 'destructive',
          });
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <Dialog open={open} onOpenChange={openChange} modal>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Default Model Settings</DialogTitle>
          <DialogDescription>
            This is the default model dialog.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form
            id='default-model-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-6 pb-8 px-3'
          >
            <FormField
              control={form.control}
              name='model'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Model</FormLabel>
                  <Popover
                    open={chatModelPopoverOpen}
                    onOpenChange={setChatModelPopoverOpen}
                    modal
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant='outline'
                        role='combobox'
                        className='w-full justify-between'
                      >
                        {field.value ? field.value : 'Select model...'}
                        <ChevronDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent>
                      <ModelsCommand
                        value={field.value}
                        onSelect={(v) => {
                          setChatModelPopoverOpen(false);
                          field.onChange(v);
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Language model used for generation or embedding.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='embeddings_model'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Embeddings Model</FormLabel>
                  <Popover
                    modal
                    open={embeddingsModelPopoverOpen}
                    onOpenChange={setEmbeddingsModelPopoverOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant='outline'
                        role='combobox'
                        className='w-full justify-between'
                      >
                        {field.value ? field.value : 'Select model...'}
                        <ChevronDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent>
                      <ModelsCommand
                        tags={['embeddings']}
                        value={field.value}
                        onSelect={(v) => {
                          setEmbeddingsModelPopoverOpen(false);
                          field.onChange(v);
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Converts text into vectors for similarity-based retrieval.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='rerank_model'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Rerank Model</FormLabel>
                  <Popover
                    modal
                    open={rerankModelPopoverOpen}
                    onOpenChange={setRerankModelPopoverOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant='outline'
                        role='combobox'
                        className='w-full justify-between'
                      >
                        {field.value ? field.value : 'Select model...'}
                        <ChevronDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent>
                      <ModelsCommand
                        tags={['rerank']}
                        value={field.value}
                        onSelect={(v) => {
                          setRerankModelPopoverOpen(false);
                          field.onChange(v);
                        }}
                      />
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Converts text into vectors for similarity-based retrieval.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>

        <DialogFooter>
          <DialogClose>
            <Button variant='outline' size='sm'>
              Cancel
            </Button>
          </DialogClose>
          <Button
            className='ml-auto'
            size='sm'
            disabled={loading}
            form='default-model-form'
            type='submit'
          >
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <Save />
            )}
            Save & Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
