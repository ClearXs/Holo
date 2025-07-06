'use client';

import { useEffect, useMemo, useState } from 'react';

import { Viewer, Worker } from '@react-pdf-viewer/core';
import { defaultLayoutPlugin } from '@react-pdf-viewer/default-layout';

import '@react-pdf-viewer/core/lib/styles/index.css';
import '@react-pdf-viewer/default-layout/lib/styles/index.css';
import { fileToUint8Array } from '@/lib/utils';
import { ScrollArea } from '../ui/scroll-area';

export type PdfViewerProps = {
  file: File | string;
  injectDefaultLayoutPlugin?: boolean;
};

export default function PdfViewer({
  file,
  injectDefaultLayoutPlugin = true,
}: PdfViewerProps) {
  const [popupState, setPopupState] = useState<{
    text: string;
    rect: DOMRect;
  } | null>(null);

  const defaultLayoutPluginInstance = defaultLayoutPlugin();

  const plugins = useMemo(() => {
    const pluginsArray = [];
    if (injectDefaultLayoutPlugin) {
      pluginsArray.push(defaultLayoutPluginInstance);
    }
    return pluginsArray;
  }, []);

  const [fileData, setFileData] = useState<Uint8Array | string>();

  useEffect(() => {
    const handleMouseUp = () => {
      const selection = window.getSelection();
      const text = selection?.toString().trim();
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null;
      const rect = range?.getBoundingClientRect();

      if (
        text &&
        text.length > 0 &&
        rect &&
        selection?.anchorNode?.parentElement?.closest('.textLayer')
      ) {
        setPopupState({ text, rect });
      } else {
        setPopupState(null);
      }
    };

    const handleScroll = () => {
      if (popupState) {
        setPopupState(null);
        window.getSelection()?.removeAllRanges(); // 清除文字选中
      }
    };

    document.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const loadFile = async () => {
      if (file instanceof File) {
        const data = await fileToUint8Array(file);
        setFileData(data);
      } else {
        setFileData(file);
      }
    };
    loadFile();
  }, [file]);

  return (
    <ScrollArea className='h-[calc(100vh-64px)] w-full'>
      <div className='flex flex-col items-center bg-[hsl(var(--sidebar-background))] text-white'>
        <Worker workerUrl='https://unpkg.com/pdfjs-dist@3.4.120/build/pdf.worker.js'>
          {fileData && <Viewer fileUrl={fileData} plugins={plugins} />}
        </Worker>
        {popupState && (
          <PopupMenu
            text={popupState.text}
            rect={popupState.rect}
            onClose={() => window.getSelection()?.removeAllRanges()}
          />
        )}
      </div>
    </ScrollArea>
  );
}

type PopupMenuProps = {
  text: string;
  rect: DOMRect;
  onClose: () => void;
};

function PopupMenu({ text, rect, onClose }: PopupMenuProps) {
  const style: React.CSSProperties = {
    position: 'fixed',
    top: rect.top + window.scrollY - 40,
    left: rect.left + window.scrollX,
    background: '#fff',
    border: '1px solid #ccc',
    padding: '6px 12px',
    borderRadius: 6,
    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
    zIndex: 1000,
  };

  return (
    <div style={style} onClick={onClose}>
      <button onClick={() => navigator.clipboard.writeText(text)}>复制</button>
      <button>标注</button>
      <button>翻译</button>
    </div>
  );
}
