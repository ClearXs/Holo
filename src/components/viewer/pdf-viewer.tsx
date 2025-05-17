'use client';

import { useCallback, useEffect, useState } from 'react';
import { useResizeObserver } from '@wojtekmaj/react-hooks';
import { pdfjs, Document, Page } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

import type { PDFDocumentProxy } from 'pdfjs-dist';
import { Button } from '../ui/button';
import { IconDownload } from '@tabler/icons-react';
import { ScrollArea } from '../ui/scroll-area';

const options = {
  cMapUrl: '/cmaps/',
  standardFontDataUrl: '/standard_fonts/',
};

const resizeObserverOptions = {};

export type PdfViewerProps = {
  file: File | string;
};

export default function PdfViewer({ file }: PdfViewerProps) {
  const [numPages, setNumPages] = useState<number>();
  const [containerRef, setContainerRef] = useState<HTMLElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>();

  const onResize = useCallback<ResizeObserverCallback>((entries) => {
    const [entry] = entries;

    if (entry) {
      setContainerWidth(entry.contentRect.width);
    }
  }, []);

  // useResizeObserver(containerRef, resizeObserverOptions, onResize);

  function onDocumentLoadSuccess({
    numPages: nextNumPages,
  }: PDFDocumentProxy): void {
    setNumPages(nextNumPages);
  }

  const [popupState, setPopupState] = useState<{
    text: string;
    rect: DOMRect;
  } | null>(null);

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

  return (
    <div className='flex flex-col items-center bg-[hsl(var(--sidebar-background))] text-white'>
      <header className='pt-2 flex flex-row items-center'>
        <div></div>
        <Button size='sm'>
          <span className='text-sm'>下载</span>
          <IconDownload />
        </Button>
      </header>
      <div className='flex flex-col items-center my-2'>
        <div className='w-full' ref={setContainerRef}>
          <Document
            file={file}
            onLoadSuccess={onDocumentLoadSuccess}
            options={options}
          >
            {Array.from(new Array(numPages), (_el, index) => (
              <Page
                key={`page_${index + 1}`}
                pageNumber={index + 1}
                className='my-2 shadow-md'
              />
            ))}
          </Document>
        </div>
      </div>
      {popupState && (
        <PopupMenu
          text={popupState.text}
          rect={popupState.rect}
          onClose={() => window.getSelection()?.removeAllRanges()}
        />
      )}
    </div>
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
