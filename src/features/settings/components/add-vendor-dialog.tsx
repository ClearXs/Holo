import { Button } from '@/components/ui/button';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import { Textarea } from '@/components/ui/textarea';
import { toast } from '@/hooks/use-toast';
import useLLMApi from '@/services/llm';
import useModelStore from '@/store/model';
import { zodResolver } from '@hookform/resolvers/zod';
import { Dialog } from '@radix-ui/react-dialog';
import { Loader2, Save } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

export type Props = {
  open: boolean;
  openChange: (open: boolean) => void;
};

const formSchema = z.object({
  name: z.string().min(1),
  base_url: z.string().url(),
  icon: z.string().optional(),
  api_key: z.string().optional(),
});
type VendorsForm = z.infer<typeof formSchema>;

export default function AddVendorDialog({ open, openChange }: Props) {
  const llmApi = useLLMApi();
  const vendors = useModelStore((state) => state.vendors);
  const setVendors = useModelStore((state) => state.setVendors);
  const [loading, setLoading] = useState<boolean>(false);

  const form = useForm<VendorsForm>({
    resolver: zodResolver(formSchema),
    values: { name: '' },
  });

  const onSubmit = (data: VendorsForm) => {
    setLoading(true);

    const newVendor = {
      name: data.name!,
      icon: data.icon!,
      api_key: data.api_key!,
      base_url: data.base_url!,
    };

    llmApi
      .addVendor({
        ...newVendor,
      })
      .then((res) => {
        if (res.code === 200) {
          toast({ title: 'Vendor added successfully' });
          const newVendors = [...vendors, res.data];
          setVendors(newVendors);
          form.reset();
          openChange(false);
        } else {
          toast({
            title: 'Failed to add vendor',
            description: res.msg,
            variant: 'destructive',
          });
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent className='max-w-2xl'>
        <DialogHeader>
          <DialogTitle>Add Vendor</DialogTitle>
          <DialogDescription>
            Please enter the vendor details below.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            id='vendors-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='space-y-6 pb-8'
          >
            <FormField
              control={form.control}
              name='name'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder='Enter a name' />
                  </FormControl>
                  <FormDescription>
                    The model vendor name is a unique identifier for the LLM
                    service provider. It helps distinguish between different
                    vendors in your application.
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
            type='submit'
            form='vendors-form'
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
