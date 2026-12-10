import { ClassroomDetail } from '../../../../features/classrooms/classroom-detail';

export default async function ClassroomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ClassroomDetail id={id} />;
}
