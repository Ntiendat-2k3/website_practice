import type { UserSummary } from '@starter/shared';

const labels: Record<UserSummary['roles'][number] | UserSummary['role'], string> = {
  admin: 'Quản trị viên',
  teacher: 'Giáo viên',
  student: 'Học sinh',
  member: 'Thành viên',
};

export function roleLabel(role: UserSummary['roles'][number] | UserSummary['role']): string {
  return labels[role];
}
