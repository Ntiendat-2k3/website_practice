'use client';
import { useQuery } from '@tanstack/react-query';
import { Alert, Card, Descriptions, Skeleton } from 'antd';
import { PageHeader } from '@starter/ui';
import { apiRequest } from '../../services/api';
import { supabaseConfigured } from '../../lib/supabase/config';
import type { UserSummary } from '@starter/shared';
import { roleLabel } from '../../lib/role-label';
import { accountName } from '@starter/shared';

export function ProfilePanel() {
  const { data, error, isLoading } = useQuery({ queryKey: ['me'], queryFn: () => apiRequest<UserSummary>('/auth/me'), enabled: supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_API_URL) });
  return <><PageHeader title="Hồ sơ của tôi" description="Thông tin tài khoản và vai trò của bạn trong CodeLab." />
    <Card style={{ marginTop: 24 }}>{isLoading ? <Skeleton active /> : error ? <Alert type="error" title={error.message} /> : data ? <Descriptions column={1} items={[{ key: 'username', label: 'Tên đăng nhập', children: accountName(data.data.email) }, { key: 'role', label: 'Vai trò', children: data.data.roles.map(roleLabel).join(', ') }, { key: 'id', label: 'Mã tài khoản', children: data.data.id }]} /> : <Alert type="info" title="Hãy cấu hình Supabase và API để xem hồ sơ của bạn." />}</Card>
  </>;
}
