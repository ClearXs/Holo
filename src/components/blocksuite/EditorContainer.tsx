'use client';

import { useEffect, useRef } from 'react';
import { useEditor } from './editor/context';

const EditorContainer = () => {
  const { editor } = useEditor()!;

  const editorContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorContainerRef.current && editor) {
      editorContainerRef.current.innerHTML = '';
      editorContainerRef.current.appendChild(editor);
    }
  }, [editor]);

  return <div className='h-full w-full' ref={editorContainerRef}></div>;
};

export default EditorContainer;
