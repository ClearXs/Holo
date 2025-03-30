import Document from './document';

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = (await params).id;

  return <Document knowledgeId={id} />;
}
