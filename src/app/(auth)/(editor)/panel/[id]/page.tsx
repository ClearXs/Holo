'use client';

import { useLayout } from '@/context/layout-context';
import Editor from '@/features/editor/editor';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function EditorPanel() {
  const router = useRouter();
  const layout = useLayout();

  useEffect(() => {
    if (layout.display === true) {
      layout.hide();
    }
  }, []);

  return (
    <div className='w-full h-full p-0'>
      <Editor
        onClose={() => {
          layout.show();
          router.back();
        }}
      />
    </div>
  );
}
