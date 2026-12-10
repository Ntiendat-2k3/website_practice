import { redirect } from 'next/navigation';
import { Alert } from 'antd';
import { getSupabaseServer } from '../../lib/supabase/server';
import { supabaseConfigured } from '../../lib/supabase/config';
import { DashboardShell } from '../../components/layout/dashboard-shell';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  let email: string | undefined;
  if (supabaseConfigured) {
    const { data, error } = await (await getSupabaseServer()).auth.getClaims();
    if (error || !data?.claims) redirect('/login');
    email = typeof data.claims.email === 'string' ? data.claims.email : undefined;
  }
  return <DashboardShell email={email}>
    {!supabaseConfigured && <Alert type="warning" showIcon title="Chưa cấu hình Supabase" description="Vui lòng thêm thông tin kết nối Supabase vào tệp .env để dùng các tính năng cần đăng nhập." style={{ marginBottom: 24 }} />}
    {children}
  </DashboardShell>;
}
