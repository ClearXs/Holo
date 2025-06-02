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
import { Database, Network, Sparkles, FileText } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onChoose?: (type: 'graph' | 'default') => void;
}

export default function KnowledgeCreationDialog({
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
            Select how you want to create your new knowledge
          </DialogDescription>
        </DialogHeader>
        <div className='grid grid-cols-2 gap-4 py-4'>
          <Card className='flex flex-col h-full cursor-pointer hover:border-primary transition-colors'>
            <CardHeader className='flex flex-row items-center gap-4'>
              <div className='rounded-full bg-primary/10 p-2'>
                <Network className='h-6 w-6 text-primary' />
              </div>
              <div>
                <CardTitle>Graph-Based Creation</CardTitle>
                <CardDescription>
                  Create with graph database structure
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Build using a graph database to create both structured and
                  unstructured data. This method focuses on relationships
                  between data points, enabling complex data modeling and
                  queries.
                </p>
                <div className='flex items-center gap-2 text-sm'>
                  <Database className='h-4 w-4' />
                  <span>Optimized for relational data structures</span>
                </div>
              </div>
            </CardContent>
            <CardFooter className='mt-auto'>
              <Button
                className='w-full transition-all duration-200 hover:scale-105'
                onClick={() => onChoose?.('graph')}
              >
                Select Graph-Based
              </Button>
            </CardFooter>
          </Card>

          <Card className='flex flex-col h-full cursor-pointer hover:border-primary transition-colors'>
            <CardHeader className='flex flex-row items-center gap-4'>
              <div className='rounded-full bg-primary/10 p-2'>
                <Sparkles className='h-6 w-6 text-primary' />
              </div>
              <div>
                <CardTitle>Default Creation</CardTitle>
                <CardDescription>Quick RAG application setup</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className='space-y-2'>
                <p className='text-sm text-muted-foreground'>
                  Quickly create Retrieval Augmented Generation (RAG)
                  applications using unstructured data. This method provides a
                  streamlined approach for building AI-powered applications with
                  minimal setup.
                </p>
                <div className='flex items-center gap-2 text-sm'>
                  <FileText className='h-4 w-4' />
                  <span>
                    Works with documents, text, and other unstructured data
                  </span>
                </div>
              </div>
            </CardContent>
            <CardFooter className='mt-auto'>
              <Button
                className='w-full transition-all duration-200 hover:scale-105'
                onClick={() => onChoose?.('default')}
              >
                Select Default
              </Button>
            </CardFooter>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}
