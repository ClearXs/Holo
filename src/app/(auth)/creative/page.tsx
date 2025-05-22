'use client';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function Creative() {
  return (
    <div className='flex flex-col h-full'>
      <header className='p-2 bg-sidebar flex flex-row items-center justify-between'>
        <Button size='sm' variant='ghost'>
          notes
        </Button>
        <Button size='sm' variant='ghost'>
          new idea
        </Button>
      </header>
      <div className='bg-sidebar grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 p-4 auto-rows-min h-full'>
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
    </div>
  );
}
