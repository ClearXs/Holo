import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Check, Copy, Eye } from 'lucide-react';
import { useState } from 'react';
import { FieldType, generateJsonSchema } from '../json-schema';
import { ScrollArea } from '@/components/ui/scroll-area';

export type PreviewJsonSchemaDialogProps = {
  schemaTitle: string;
  schemaDescription: string;
  fields: FieldType[];
};

export default function PreviewJsonSchemaDialog({
  schemaTitle,
  schemaDescription,
  fields,
}: PreviewJsonSchemaDialogProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(doGenerateJsonSchema());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const doGenerateJsonSchema = () => {
    return generateJsonSchema(schemaTitle, schemaDescription, fields);
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant='outline' size='sm'>
          <Eye className='h-4 w-4' /> Preview
        </Button>
      </DialogTrigger>
      <DialogContent className='max-w-4xl max-h-[80vh] overflow-auto'>
        <DialogHeader>
          <DialogTitle>JSON Schema Preview</DialogTitle>
        </DialogHeader>
        <div className='space-y-4'>
          <div className='flex justify-end'>
            <Button
              variant='outline'
              size='sm'
              onClick={copyToClipboard}
              className={cn(copied && 'bg-green-100')}
            >
              {copied ? (
                <>
                  <Check className='h-4 w-4 mr-1' /> Copied
                </>
              ) : (
                <>
                  <Copy className='h-4 w-4 mr-1' /> Copy Schema
                </>
              )}
            </Button>
          </div>
          <div className='bg-slate-950 rounded-md overflow-hidden'>
            <ScrollArea className='h-[50vh]'>
              <pre className='text-slate-50 p-4 text-sm'>
                {doGenerateJsonSchema()}
              </pre>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
