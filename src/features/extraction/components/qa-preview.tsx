'use client';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface QAItem {
  question: string;
  answer: string;
}

export default function QAPreview({ qaList }: { qaList: QAItem[] }) {
  if (qaList.length === 0) {
    return (
      <Card>
        <CardContent className='pt-6'>
          <p className='text-center text-muted-foreground'>
            No QA data to preview
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className='w-full'>
      <CardHeader>
        <CardTitle>QA List Preview</CardTitle>
      </CardHeader>
      <CardContent>
        <Accordion type='single' collapsible className='w-full'>
          {qaList.map((item, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className='font-medium text-left'>
                {item.question || (
                  <span className='text-muted-foreground italic'>
                    (Empty question)
                  </span>
                )}
              </AccordionTrigger>
              <AccordionContent className='text-muted-foreground whitespace-pre-wrap'>
                {item.answer || <span className='italic'>(Empty answer)</span>}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
