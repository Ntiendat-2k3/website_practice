import { ProblemStudio } from '../../../../../features/problems/problem-studio';

export default async function EditProblemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProblemStudio id={id} />;
}
