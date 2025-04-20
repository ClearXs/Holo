import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import useChatOptionsStore from './chat-options-store';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  token_limit: z.number().min(1),
  temperature: z.number().min(1),
  max_tokens: z.number().optional(),
});

type ChatOptionForm = z.infer<typeof formSchema>;

const ChatOptionsForm: React.FC = () => {
  const options = useChatOptionsStore((state) => state.options);
  const setOptions = useChatOptionsStore((state) => state.setOptions);

  const form = useForm<ChatOptionForm>({
    resolver: zodResolver(formSchema),
    values: options,
  });

  return (
    <div className='flex flex-col gap-1'>
      <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
        Settings Chat Options
      </h4>
      <Separator />
      <Form {...form}>
        <form id='testing-form' className='flex-1 space-y-5'>
          <FormField
            control={form.control}
            name='token_limit'
            render={({ field }) => (
              <FormItem className='space-y-1'>
                <FormLabel>Token limit</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type='number'
                    value={options.token_limit}
                    onChange={(e) => {
                      setOptions({
                        ...options,
                        token_limit: Number(e.target.value),
                      });
                    }}
                  ></Input>
                </FormControl>
                <FormDescription>
                  Maximum number of tokens a model can process in one input or
                  output.
                </FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='temperature'
            render={({ field }) => (
              <FormItem className='space-y-1'>
                <FormLabel>Temperature</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type='number'
                    value={options.temperature}
                    onChange={(e) => {
                      setOptions({
                        ...options,
                        temperature: Number(e.target.value),
                      });
                    }}
                  ></Input>
                </FormControl>
                <FormDescription>
                  Controls randomness; higher values generate more creative,
                  less deterministic responses.
                </FormDescription>
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name='max_tokens'
            render={({ field }) => (
              <FormItem className='space-y-1'>
                <FormLabel>Max Tokens</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    type='number'
                    value={options.max_tokens}
                    onChange={(e) => {
                      setOptions({
                        ...options,
                        max_tokens: Number(e.target.value),
                      });
                    }}
                  ></Input>
                </FormControl>
                <FormDescription>
                  Limits the number of tokens in the model’s output.
                </FormDescription>
              </FormItem>
            )}
          />
        </form>
      </Form>
    </div>
  );
};

export default ChatOptionsForm;
