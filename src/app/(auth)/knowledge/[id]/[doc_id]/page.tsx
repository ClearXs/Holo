import Chunk from './chunk';

export default async function ChunkPage({
  params,
}: {
  params: Promise<{ doc_id: string }>;
}) {
  const id = (await params).doc_id;

  return <Chunk docId={id} />;
}
