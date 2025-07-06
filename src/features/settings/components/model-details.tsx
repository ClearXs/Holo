import useModelStore from '@/store/model';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import useLLMApi, { ModelInfo, Vendor } from '@/services/llm';
import Empty from '@/components/error/empty-data';
import {
  IconBookUpload,
  IconCheck,
  IconEdit,
  IconMinus,
  IconPlus,
  IconX,
} from '@tabler/icons-react';
import { Textarea } from '@/components/ui/textarea';
import ModelCard from './model-card';
import ModelTableDialog from './model-table-dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';

type ModelDetailsProps = {
  vendor: Vendor;
};

const formSchema = z.object({
  name: z.string().optional(),
  icon: z.any().optional(),
  base_url: z.string().optional(),
  api_key: z.string().optional(),
});
type VendorsForm = z.infer<typeof formSchema>;

export default function ModelDetails({ vendor }: ModelDetailsProps) {
  const models = useModelStore((state) => state.models) || [];
  const setModels = useModelStore((state) => state.setModels);
  const setVendors = useModelStore((state) => state.setVendors);
  const vendors = useModelStore((state) => state.vendors);
  const llmApi = useLLMApi();
  const form = useForm<VendorsForm>({
    resolver: zodResolver(formSchema),
    values: vendor,
  });
  const vendorModels = useMemo(() => {
    return models.filter((model) => model.vendor === vendor.name);
  }, [vendor]);
  const [vendorName, setVendorName] = useState<string>(() => vendor.name);
  const [tempVendor, setTempVendor] = useState<Vendor>(vendor);
  const [openModelManage, setOpenModelManage] = useState<boolean>(false);

  const handleAddModelVendor = (model: ModelInfo) => {
    const newModel = { ...model, vendor: tempVendor.name };
    const newModels = models.map((m) => {
      if (m.id === model.id) {
        return newModel;
      }
      return m;
    });
    setModels(newModels);
    llmApi.updateModelVendor(model.id, tempVendor.name);
  };

  const handleRemoveModelVendor = (model: ModelInfo) => {
    const newModel = { ...model, vendor: undefined };
    const newModels = models.map((m) => {
      if (m.id === model.id) {
        return newModel;
      }
      return m;
    });
    setModels(newModels);
    llmApi.updateModelVendor(model.id, undefined);
  };

  useEffect(() => {
    setVendorName(vendor.name);
    setTempVendor(vendor);
  }, [vendor]);

  const [editVendorName, setEditVendorName] = useState<boolean>(false);

  const onSubmit = (data: VendorsForm) => {
    const newTempVendor = {
      ...tempVendor,
      name: data.name!,
      icon: data.icon!,
      api_key: data.api_key!,
      base_url: data.base_url!,
    };
    setTempVendor(newTempVendor);
    const newVendors = vendors.map((item) => {
      if (item.id === newTempVendor.id) {
        return newTempVendor;
      }
      return item;
    });
    setVendors(newVendors);
    llmApi
      .updateVendor({
        ...newTempVendor,
      })
      .then((res) => {
        if (res.code === 200) {
          form.reset();
        } else {
        }
      });
  };

  return (
    <>
      <ScrollArea className='-mx-1 px-3 w-full'>
        <div className='flex-1 w-full flex flex-col gap-1'>
          <header className='flex flex-row items-center gap-1'>
            <div
              className='mr-2'
              style={{
                backgroundImage: `url(${tempVendor.icon})`,
                backgroundSize: 'cover',
                width: '24px',
                height: '24px',
                borderRadius: '50%',
              }}
              aria-label={`${tempVendor.icon} logo`}
            />

            {editVendorName === false ? (
              <>
                <h4> {tempVendor.name}</h4>
                <Button
                  size='sm'
                  variant='ghost'
                  className='px-2'
                  onClick={() => setEditVendorName(true)}
                >
                  <IconEdit />
                </Button>
              </>
            ) : (
              <>
                <Input
                  value={vendorName}
                  placeholder='input vendor name'
                  className='w-48 h-8'
                  onChange={(e) => setVendorName(e.target.value)}
                />
                <Button
                  size='sm'
                  variant='ghost'
                  className='px-2'
                  onClick={() => {
                    onSubmit({ name: vendorName });
                    setEditVendorName(false);
                  }}
                >
                  <IconCheck />
                </Button>
                <Button
                  size='sm'
                  variant='ghost'
                  className='px-2'
                  onClick={() => setEditVendorName(false)}
                >
                  <IconX />
                </Button>
              </>
            )}

            <Tooltip>
              <TooltipTrigger className='ml-auto'>
                <Button
                  size='sm'
                  variant='ghost'
                  type='submit'
                  form='model-details-form'
                >
                  <IconBookUpload />
                </Button>
              </TooltipTrigger>
              <TooltipContent>Save vendor</TooltipContent>
            </Tooltip>
          </header>
          <Separator />
          <Form {...form}>
            <form
              id='model-details-form'
              onSubmit={form.handleSubmit(onSubmit)}
              className='space-y-6 pb-8'
            >
              <FormField
                control={form.control}
                name='base_url'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Base Url</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder='Enter a base url' />
                    </FormControl>
                    <FormDescription>
                      This is the base address or endpoint of the LLM service.
                      It tells your application where to send requests.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='api_key'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Api Key</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder='Enter a api key' />
                    </FormControl>
                    <FormDescription>
                      (OP) Secret token for authentication to access the LLM
                      service.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name='icon'
                render={({ field }) => (
                  <FormItem className='space-y-1'>
                    <FormLabel>Icon</FormLabel>
                    <FormControl>
                      <Textarea
                        {...field}
                        placeholder='Enter a icon url'
                        style={{ height: '100px' }}
                      />
                    </FormControl>
                    <FormDescription>
                      (OP) Secret token for authentication to access the LLM
                      service.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </form>
          </Form>

          <div className='flex flex-row items-center'>
            <h4>Model</h4>
            <Button
              size='sm'
              variant='ghost'
              className='ml-auto'
              onClick={() => setOpenModelManage(true)}
            >
              <IconPlus />
            </Button>
          </div>
          <Separator />

          <div className='flex flex-col gap-2'>
            {vendorModels.length > 0 ? (
              vendorModels.map((model) => {
                return (
                  <ModelCard
                    key={model.id}
                    vendor={vendor}
                    model={model}
                    operation={
                      <>
                        <Button
                          variant='destructive'
                          className='ml-auto w-4 h-6 px-4'
                          onClick={() => {
                            handleRemoveModelVendor(model);
                          }}
                        >
                          <IconMinus />
                        </Button>
                      </>
                    }
                  />
                );
              })
            ) : (
              <Empty title='No models found for this vendor.'></Empty>
            )}
          </div>
        </div>
      </ScrollArea>
      <ModelTableDialog
        open={openModelManage}
        openChange={setOpenModelManage}
        operation={(model) => {
          if (model.vendor === tempVendor.name) {
            return (
              <Button
                variant='destructive'
                className='ml-auto w-4 h-6 px-4'
                onClick={() => handleRemoveModelVendor(model)}
              >
                <IconMinus />
              </Button>
            );
          } else {
            return (
              <Button
                className='ml-auto w-4 h-6 px-4'
                onClick={() => handleAddModelVendor(model)}
              >
                <IconPlus />
              </Button>
            );
          }
        }}
      />
    </>
  );
}
