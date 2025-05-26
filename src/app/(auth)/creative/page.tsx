'use client';

import { TreeDataItem, TreeView } from '@/components/tree-view';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { IconMenuOrder, IconSearch } from '@tabler/icons-react';
import { PanelLeft } from 'lucide-react';
import React, { useState } from 'react';

const data: TreeDataItem[] = [
  {
    id: '1',
    name: 'Item 1',
    children: [
      {
        id: '2',
        name: 'Item 1.1',
        children: [
          {
            id: '3',
            name: 'Item 1.1.1',
          },
          {
            id: '4',
            name: 'Item 1.1.2',
          },
        ],
      },
      {
        id: '5',
        name: 'Item 1.2 (disabled)',
        disabled: true,
      },
    ],
  },
  {
    id: '6',
    name: 'Item 2 (draggable)',
    draggable: true,
  },
];

export default function Creative() {
  const [openChat, setOpenChat] = useState<boolean>(false);

  return (
    <div className='grid grid-cols-6 h-full'>
      <div className='col-span-1 border-r-[1px]'>
        <p className='text-sm text-muted-foreground'>Personalize Knowledge</p>
        <TreeView data={data} />
        {/* <SidebarRail /> */}
        <Separator />
        <p className='text-sm text-muted-foreground'>Shared Knowledge</p>
        <TreeView data={data} />
      </div>
      <div className={openChat ? 'col-span-3' : 'col-span-5'}>
        <Card>
          <CardHeader>
            <CardTitle>Create project</CardTitle>
            <CardDescription>
              Deploy your new project in one-click.
            </CardDescription>
          </CardHeader>
          <CardContent></CardContent>
        </Card>
        <Tabs defaultValue='reading'>
          <TabsList>
            <TabsTrigger value='reading'>Reading</TabsTrigger>
            <TabsTrigger value='study'>Study</TabsTrigger>
          </TabsList>
          <TabsContent value='reading'>
            <header className='flex flex-row items-center px-2'>
              <Button
                variant='outline'
                className={cn(
                  'relative h-8 w-full flex-1 justify-start rounded-md bg-muted/25 text-sm font-normal text-muted-foreground shadow-none hover:bg-muted/50 sm:pr-12 md:w-40 md:flex-none lg:w-56 xl:w-64'
                )}
              >
                <IconSearch
                  aria-hidden='true'
                  className='absolute left-1.5 top-1/2 -translate-y-1/2'
                />
                <span className='ml-3'>Search documents</span>
              </Button>
              <Button
                data-sidebar='trigger'
                variant='ghost'
                size='icon'
                className='h-8 w-8 ml-auto'
              >
                <IconMenuOrder />
              </Button>
            </header>
            <div className='grid grid-cols-3 '>
              {[...Array(6)].map((i) => {
                return (
                  <Card key={i} className='m-2'>
                    <CardHeader>
                      <CardTitle>Create project</CardTitle>
                      <CardDescription>
                        Deploy your new project in one-click.
                      </CardDescription>
                    </CardHeader>
                    <CardContent></CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
          <TabsContent value='study'>Change your password here.</TabsContent>
        </Tabs>
      </div>

      {openChat && <div className='col-span-2'></div>}

      <ChatTrigger
        variant='outline'
        className='scale-125 sm:scale-100 absolute right-2'
        onClick={() => {
          setOpenChat(!openChat);
        }}
      />
    </div>
  );
}
const ChatTrigger = React.forwardRef<
  React.ElementRef<typeof Button>,
  React.ComponentProps<typeof Button>
>(({ className, onClick, ...props }, ref) => {
  return (
    <Button
      ref={ref}
      data-sidebar='trigger'
      variant='ghost'
      size='icon'
      className={cn('h-7 w-7', className)}
      onClick={(event) => {
        onClick?.(event);
      }}
      {...props}
    >
      <PanelLeft />
      <span className='sr-only'>Toggle Sidebar</span>
    </Button>
  );
});

ChatTrigger.displayName = 'ChatTrigger';
