import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { EpisodeMethod } from '@/services/episode';
import { IconJson, IconMessage, IconTextCaption } from '@tabler/icons-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChoose?: (type: EpisodeMethod) => void;
}

export default function EpisodeCreationDialog({
  open,
  onOpenChange,
  onChoose,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[1000px]'>
        <DialogHeader>
          <DialogTitle>Choose Creation Method</DialogTitle>
          <DialogDescription>
            Select how you want to create your new episode
          </DialogDescription>
        </DialogHeader>
        <div className='grid grid-cols-3 gap-4 py-4'>
          <Card className='flex flex-col h-full cursor-pointer hover:border-primary transition-colors'>
            <CardHeader className='flex flex-row items-center gap-4'>
              <div className='rounded-full bg-primary/10 p-2'>
                <IconTextCaption className='h-6 w-6 text-primary' />
              </div>
              <div>
                <CardTitle>Text-Based Creation</CardTitle>
                <CardDescription>
                  Create with text-based structure
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Represents a plain text episode.
                </p>
              </div>
            </CardContent>
            <CardFooter className='mt-auto'>
              <Button
                className='w-full transition-all duration-200 hover:scale-105'
                onClick={() => onChoose?.('text')}
              >
                Select Text-Based
              </Button>
            </CardFooter>
          </Card>

          <Card className='flex flex-col h-full cursor-pointer hover:border-primary transition-colors'>
            <CardHeader className='flex flex-row items-center gap-4'>
              <div className='rounded-full bg-primary/10 p-2'>
                <IconJson className='h-6 w-6 text-primary' />
              </div>
              <div>
                <CardTitle>Json-Based Creation</CardTitle>
                <CardDescription>
                  Create with JSON-based structure
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Represents an episode containing a JSON string object with
                  structured data.
                </p>
              </div>
            </CardContent>
            <CardFooter className='mt-auto'>
              <Button
                className='w-full transition-all duration-200 hover:scale-105'
                onClick={() => onChoose?.('json')}
              >
                Select Json-Based
              </Button>
            </CardFooter>
          </Card>

          <Card className='flex flex-col h-full cursor-pointer hover:border-primary transition-colors'>
            <CardHeader className='flex flex-row items-center gap-4'>
              <div className='rounded-full bg-primary/10 p-2'>
                <IconMessage className='h-6 w-6 text-primary' />
              </div>
              <div>
                <CardTitle>Message-Based Creation</CardTitle>
                <CardDescription>
                  Create with message-based structure
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Represents a standard message-type episode. The content for
                  this type should be formatted as "actor: content". For
                  example, "user: Hello, how are you?" or "assistant: I'm doing
                  well, thank you for asking."
                </p>
              </div>
            </CardContent>
            <CardFooter className='mt-auto'>
              <Button
                className='w-full transition-all duration-200 hover:scale-105'
                onClick={() => onChoose?.('message')}
              >
                Select Message-Based
              </Button>
            </CardFooter>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
