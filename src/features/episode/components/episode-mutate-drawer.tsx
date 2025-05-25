import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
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
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import useEpisodeApi, { Episode } from '@/services/episode';
import { useState } from 'react';
import { Loader2, Save } from 'lucide-react';
import R from '@/services/type';
import useEpisodeStore from '../store';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentRow?: Episode;
}

const formSchema = z.object({
  name: z.string().min(1, 'Name is required.'),
  description: z.string().optional(),
});
type EpisodeForm = z.infer<typeof formSchema>;

export default function EpisodeMutateDrawer({
  open,
  onOpenChange,
  currentRow,
}: Props) {
  const episodeApi = useEpisodeApi();
  const [loading, setLoading] = useState(false);

  const isUpdate = !!currentRow;

  const { knowledgeId } = useEpisodeStore();

  const form = useForm<EpisodeForm>({
    resolver: zodResolver(formSchema),
    values: currentRow ?? {
      name: '',
      description: '',
    },
  });

  const onSubmit = (data: EpisodeForm) => {
    setLoading(true);

    let promise: Promise<R<boolean>>;
    if (isUpdate) {
      promise = episodeApi.update({
        ...currentRow!,
        description: data.description,
        name: data.name,
      });
    } else {
      promise = episodeApi.save({
        knowledge_id: knowledgeId!,
        description: data.description,
        name: data.name,
      });
    }
    promise
      .then((res) => {
        if (res.code === 200 && res.data) {
          // do something with the form data
          onOpenChange(false);
          form.reset();
          toast({
            title: isUpdate
              ? 'Episode updated successfully'
              : 'Episode created successfully',
            description: res.msg,
          });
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
        form.reset();
      }}
    >
      <SheetContent className='flex flex-col'>
        <SheetHeader className='text-left'>
          <SheetTitle>{isUpdate ? 'Update' : 'Create'} Episode</SheetTitle>
          <SheetDescription>
            {isUpdate
              ? 'Update the Episode by providing necessary info.'
              : 'Add a new Episode by providing necessary info.'}
            Click save when you&apos;re done.
          </SheetDescription>
        </SheetHeader>
        <Form {...form}>
          <form
            id='Episodes-form'
            onSubmit={form.handleSubmit(onSubmit)}
            className='flex-1 space-y-5'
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
                  <FormMessage />
                  <FormDescription>
                    This is the name of the episode. It will be used to identify
                    the episode in the list.
                  </FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='description'
              render={({ field }) => (
                <FormItem className='space-y-1'>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea {...field} placeholder='Enter a description' />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    This is the description of the episode.
                  </FormDescription>
                </FormItem>
              )}
            />

            <Separator />

            <SheetTitle>Episode Params</SheetTitle>
          </form>
        </Form>
        <SheetFooter className='gap-2'>
          <SheetClose asChild>
            <Button variant='outline'>Close</Button>
          </SheetClose>
          <Button form='Episodes-form' type='submit' disabled={loading}>
            {loading ? (
              <Loader2 className='mr-2 h-4 w-4 animate-spin' />
            ) : (
              <Save />
            )}
            Save Changes
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
