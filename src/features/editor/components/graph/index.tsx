import { OrderedExcalidrawElement } from '@excalidraw/excalidraw/element/types';
import {
  AppState,
  BinaryFiles,
  ExcalidrawImperativeAPI,
} from '@excalidraw/excalidraw/types';
import { debounce } from 'lodash';
import dynamic from 'next/dynamic';
import { useEffect, useRef } from 'react';

const ExcalidarwWrapper = dynamic(
  async () =>
    (await import('@/components/excalidraw/excalidraw-wrapper')).default,
  {
    ssr: false,
  }
);

export default function GraphEditor() {
  const excalidrawAPIRef = useRef<ExcalidrawImperativeAPI>(null);

  useEffect(() => {
    const sceneData = window.localStorage.getItem('excalidraw');
    sceneData && excalidrawAPIRef.current?.updateScene(JSON.parse(sceneData));
  }, [excalidrawAPIRef.current]);

  const updateScene = debounce(
    (
      elements: OrderedExcalidrawElement[],
      appState: AppState,
      files: BinaryFiles
    ) => {
      window.localStorage.setItem(
        'excalidraw',
        JSON.stringify({ elements, appState, files })
      );
    },
    500
  );

  return (
    <ExcalidarwWrapper
      onChange={(elements, appState, files) => {
        updateScene(elements, appState, files);
      }}
      excalidrawAPI={(api) => (excalidrawAPIRef.current = api)}
    />
  );
}
