import { ProblemWorkspace } from '../../../../features/problems/problem-workspace';

export default async function ProblemPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ classroomId?: string }>;
}) {
  const [{ slug }, { classroomId }] = await Promise.all([params, searchParams]);
  return <ProblemWorkspace key={slug} slug={slug} classroomId={classroomId} />;
}
