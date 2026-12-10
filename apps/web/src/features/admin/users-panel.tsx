'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Card, Empty, Space, Switch, Table, Tag, Typography } from 'antd';
import type { UserSummary } from '@starter/shared';
import { PageHeader } from '@starter/ui';
import { apiRequest } from '../../services/api';
import { supabaseConfigured } from '../../lib/supabase/config';
import { roleLabel } from '../../lib/role-label';
import { accountName } from '@starter/shared';

export function UsersPanel() {
  const enabled = supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_API_URL);
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const principal = useQuery({ queryKey: ['me'], enabled, queryFn: () => apiRequest<UserSummary>('/auth/me') });
  const isAdmin = principal.data?.data.roles.includes('admin');
  const users = useQuery({ queryKey: ['admin-users'], enabled: enabled && Boolean(isAdmin), queryFn: () => apiRequest<UserSummary[]>('/users') });
  const teacherRole = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) => apiRequest(`/users/${id}/teacher-role`, { method: 'PUT', body: JSON.stringify({ enabled }) }),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['admin-users'] }); void message.success('Đã cập nhật quyền giáo viên'); },
    onError: (error) => void message.error(error.message),
  });
  return <Space orientation="vertical" size="large" style={{ width: '100%' }}>
    <PageHeader title="Tài khoản" description="Quản trị quyền giáo viên. Mỗi thay đổi được lưu nhật ký." />
    {!enabled && <Alert type="warning" showIcon title="Chưa cấu hình Supabase hoặc API" />}
    {principal.error && <Alert type="error" showIcon title="Không tải được quyền tài khoản" description={principal.error.message} />}
    {principal.data && !isAdmin && <Alert type="error" showIcon title="Bạn không có quyền xem trang này" />}
    {users.error && <Alert type="error" showIcon title="Không tải được tài khoản" description={users.error.message} />}
    {isAdmin && <Card><Table<UserSummary> rowKey="id" dataSource={users.data?.data ?? []} loading={users.isLoading} locale={{ emptyText: <Empty description="Chưa có tài khoản" /> }} pagination={{ pageSize: 10 }} scroll={{ x: 600 }} columns={[
      { title: 'Tên đăng nhập', dataIndex: 'email', render: (value: string) => <Typography.Text>{accountName(value)}</Typography.Text> },
      { title: 'Vai trò', render: (_value, user) => <Space>{user.roles.map((role) => <Tag key={role}>{roleLabel(role)}</Tag>)}</Space> },
      { title: 'Giáo viên', render: (_value, user) => <Switch aria-label={`Quyền giáo viên của ${accountName(user.email)}`} checked={user.roles.includes('teacher')} loading={teacherRole.isPending} disabled={teacherRole.isPending} onChange={(checked) => teacherRole.mutate({ id: user.id, enabled: checked })} /> },
    ]} /></Card>}
  </Space>;
}
