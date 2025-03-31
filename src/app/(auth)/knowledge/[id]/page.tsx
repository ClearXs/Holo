import Doc from './doc';

export default async function DocumentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = (await params).id;

  return <Doc knowledgeId={id} />;
}
