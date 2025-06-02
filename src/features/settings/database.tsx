'use client';

import { Config } from '@/services/config';
import ContentSection from './components/content-section';
import { SettingsProps } from './settings';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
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
import { Input } from '@/components/ui/input';
import { debounce } from 'lodash';
import { ScrollArea } from '@/components/ui/scroll-area';

const databaseFormSchema = z.object({
  database_host: z.string(),
  database_port: z.number(),
  database_username: z.string({
    required_error: 'Please select an email to display.',
  }),
  database_password: z.string(),
  database_database: z.string(),

  vector_host: z.string(),
  vector_port: z.number(),

  neo4j_url: z.string(),
  neo4j_username: z.string(),
  neo4j_password: z.string(),
});

type DatabaseFormValues = z.infer<typeof databaseFormSchema>;

export type SettingsDatabaseProps = {
  config: Config;
  updateConfig: SettingsProps['updateConfig'];
};

export default function SettingsDatabase({
  config,
  updateConfig,
}: SettingsDatabaseProps) {
  const form = useForm<DatabaseFormValues>({
    resolver: zodResolver(databaseFormSchema),
    defaultValues: {
      database_host: config?.database?.host || '',
      database_port: config?.database?.port || 0,
      database_username: config?.database?.username || '',
      database_password: config?.database?.password || '',
      database_database: config?.database?.database || '',

      vector_host: config?.vector_store?.host || '',
      vector_port: config?.vector_store?.port || 0,

      neo4j_url: config?.neo4j?.url || '',
      neo4j_username: config?.neo4j?.username || '',
      neo4j_password: config?.neo4j?.password || '',
    },
    mode: 'onChange',
  });

  async function onSubmit(data: DatabaseFormValues) {
    const newConfig = {
      ...config,
      database: {
        host: data.database_host,
        port: data.database_port,
        username: data.database_username,
        password: data.database_password,
        database: data.database_database,
      },
      vector_store: {
        host: data.vector_host,
        port: data.vector_port,
      },
      neo4j: {
        url: data.neo4j_url,
        username: data.neo4j_username,
        password: data.neo4j_password,
      },
    };

    updateConfig(newConfig);
  }

  return (
    <ContentSection
      title='Database'
      desc='Configures the PostgreSQL for relational data; Chroma for vector storage and similarity search.'
    >
      <ScrollArea className='flex-1 -mx-1 px-3'>
        <Form {...form}>
          <form
            onChange={debounce(form.handleSubmit(onSubmit), 500)}
            className='space-y-8'
          >
            <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
              PostgreSQL
            </h4>
            <FormField
              control={form.control}
              name='database_host'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Database Host</FormLabel>
                  <FormControl>
                    <Input placeholder='localhost' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    PostgreSQL host, e.g., localhost
                  </FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='database_port'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Database Port</FormLabel>
                  <FormControl>
                    <Input
                      placeholder='5432'
                      {...field}
                      type='number'
                      onChange={(e) => field.onChange(Number(e.target.value))}
                      value={field.value}
                    />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>PostgreSQL port, e.g., 5432</FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='database_username'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Database Username</FormLabel>
                  <FormControl>
                    <Input placeholder='username' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    PostgreSQL username, e.g., postgres
                  </FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='database_password'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Database Password</FormLabel>
                  <FormControl>
                    <Input type='password' placeholder='password' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>PostgreSQL Password</FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='database_database'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Database Name</FormLabel>
                  <FormControl>
                    <Input placeholder='database_name' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>PostgreSQL Database Name</FormDescription>
                </FormItem>
              )}
            />
            <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
              Chroma
            </h4>
            <FormField
              control={form.control}
              name='vector_host'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vector Store Host</FormLabel>
                  <FormControl>
                    <Input placeholder='localhost' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    Chroma vector store host, e.g., localhost
                  </FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='vector_port'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vector Store Port</FormLabel>
                  <FormControl>
                    <Input type='number' placeholder='6333' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    Chroma vector store port, e.g., 6333
                  </FormDescription>
                </FormItem>
              )}
            />
            <h4 className='scroll-m-20 text-xl font-semibold tracking-tight'>
              Neo4j
            </h4>
            <FormField
              control={form.control}
              name='neo4j_url'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Neo4j url</FormLabel>
                  <FormControl>
                    <Input placeholder='neo4j://localhost:7687' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>
                    Neo4j url, e.g., neo4j://localhost:7687
                  </FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='neo4j_username'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Neo4j Username</FormLabel>
                  <FormControl>
                    <Input placeholder='neo4j' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>Neo4j Username</FormDescription>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name='neo4j_password'
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Neo4j Password</FormLabel>
                  <FormControl>
                    <Input type='password' placeholder='password' {...field} />
                  </FormControl>
                  <FormMessage />
                  <FormDescription>Neo4j Password</FormDescription>
                </FormItem>
              )}
            />
          </form>
        </Form>
      </ScrollArea>
    </ContentSection>
  );
}
