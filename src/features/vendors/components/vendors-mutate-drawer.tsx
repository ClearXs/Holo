import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import useLLMApi, { Vendor } from '@/services/llm';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { toast } from '@/hooks/use-toast';
import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import useModelStore from '@/store/model';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow?: Vendor;
}

const formSchema = z.object({
  icon: z.string().optional(),
  base_url: z.string().min(1, 'Base Url is required.'),
  api_key: z.string().optional(),
});
type VendorsForm = z.infer<typeof formSchema>;

export default function VendorsMutateDrawer({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  const [loading, setLoading] = useState(false);
  const vendors = useModelStore((state) => state.vendors);
  const setVendors = useModelStore((state) => state.setVendors);
  const form = useForm<VendorsForm>({
    resolver: zodResolver(formSchema),
    defaultValues: currentRow ?? {
      base_url: '',
    },
  });

  const llmAPi = useLLMApi();

  const onSubmit = (data: VendorsForm) => {
    setLoading(true);
    llmAPi
      .updateVendor({
        ...currentRow,
        icon: data.icon!,
        base_url: data.base_url,
        api_key: data.api_key!,
      })
      .then((res) => {
        if (res.code === 200) {
          toast({ title: 'vendor updated successfully' });
          const newVendors = vendors.map((vendor) => {
            if (vendor.id === currentRow?.id) {
              return {
                ...vendor,
                icon: data.icon!,
                api_key: data.api_key!,
                base_url: data.base_url,
              };
            }
            return vendor;
          });
          setVendors(newVendors);
          onOpenChange(false);
          form.reset();
        } else {
          toast({ variant: 'destructive', content: res.msg });
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
      }}
    >
      <SheetContent className='flex flex-col'>
        <SheetHeader className='text-left'>
          <SheetTitle>{'Edit'} Vendor</SheetTitle>
        </SheetHeader>
        <Form {...form}>
          <form
            id='model-mutate-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-6 pb-8'
          >
            <FormField
              control={form.control}
              name='icon'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Icon</FormLabel>
                  <FormControl>
                    <Textarea {...field} placeholder='Enter a icon' />
                  </FormControl>
                  <FormDescription>
                    Icon image or URL shown in the UI for this LLM.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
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
                    This is the base address or endpoint of the LLM service. It
                    tells your application where to send requests.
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
                    <Textarea {...field} placeholder='Enter a api key' />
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
        <SheetFooter className='gap-2'>
          <SheetClose asChild>
            <Button variant='outline'>Close</Button>
          </SheetClose>
          <Button form='model-mutate-form' type='submit' disabled={loading}>
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <Save />
            )}
            Save changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
