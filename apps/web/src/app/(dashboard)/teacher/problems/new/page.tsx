import { ProblemStudio } from '../../../../../features/problems/problem-studio';

export default async function NewProblemPage({ searchParams }: { searchParams: Promise<{ classroomId?: string }> }) {
  const { classroomId } = await searchParams;
  return <ProblemStudio initialClassroomId={classroomId} />;
}
