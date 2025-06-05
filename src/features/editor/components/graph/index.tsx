import dynamic from 'next/dynamic';

const GraphEditor = dynamic(
  async () =>
    (await import('@/components/excalidraw/excalidraw-wrapper')).default,
  {
    ssr: false,
  }
);

export default GraphEditor;
