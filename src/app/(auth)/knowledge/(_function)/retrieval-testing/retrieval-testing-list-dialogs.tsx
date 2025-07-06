import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Knowledge } from '@/services/knowledge';
import useRetrievalSettingsApi, {
  RetrievalTesting,
} from '@/services/retrieval_settings';
import { Dialog } from '@radix-ui/react-dialog';
import { useEffect, useState } from 'react';

export type Props = {
  knowledge: Knowledge;
  open: boolean;
  openChange: (open: boolean) => void;
  onConfirmSetting: (testing: RetrievalTesting) => void;
};

export default function RetrievalTestingListDialog({
  knowledge,
  open,
  openChange,
  onConfirmSetting,
}: Props) {
  const retrievalSettingsApi = useRetrievalSettingsApi();
  const [retrievalTestingList, setRetrievalTestingList] = useState<
    RetrievalTesting[]
  >([]);

  useEffect(() => {
    retrievalSettingsApi.list(knowledge.id).then((res) => {
      if (res.code === 200) {
        setRetrievalTestingList(res.data);
      }
    });
  }, []);

  return (
    <Dialog open={open} onOpenChange={openChange}>
      <DialogContent className='w-[30%] h-64'>
        <DialogHeader>
          <DialogTitle>Retrieval Testing History</DialogTitle>
        </DialogHeader>
        <ScrollArea className='max-h-[calc(100vh-200px)]'>
          {retrievalTestingList.map((testing, i) => {
            return (
              <div
                key={i}
                className='rounded-md border px-4 py-2 font-mono text-sm shadow-sm cursor-pointer'
                onClick={() => {
                  onConfirmSetting(testing);
                  openChange(false);
                }}
              >
                {testing.query.query_str}
              </div>
            );
          })}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
