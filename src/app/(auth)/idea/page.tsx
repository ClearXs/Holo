'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import EditorDialog from '@/features/editor/editor-dialog';
import { IconPlus } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function Idea() {
  const router = useRouter();
  const [open, setOpen] = useState<boolean>(false);

  return (
    <>
      <div className='flex flex-col h-full'>
        <header className='p-2 bg-sidebar flex flex-row items-center justify-between'>
          <span></span>
          <Button size='sm'>
            <IconPlus />
            new idea
          </Button>
        </header>
        <div className='bg-sidebar grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-4 p-4 auto-rows-min h-full'>
          {[...Array(6)].map((i) => {
            return (
              <Card key={i} className='m-2' onClick={() => setOpen(true)}>
                <CardHeader>
                  <CardTitle>Create project</CardTitle>
                  <CardDescription>
                    Deploy your new project in one-click.
                  </CardDescription>
                </CardHeader>
                <CardContent></CardContent>
                <CardFooter></CardFooter>
              </Card>
            );
          })}
        </div>
      </div>
      <EditorDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
