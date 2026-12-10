'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Alert, Button, Card, Empty, Input, Pagination, Result, Select, Space, Table, Tag } from 'antd';
import { Plus } from 'lucide-react';
import { type ProblemPage, type ProblemSummary, type UserSummary } from '@starter/shared';
import { PageHeader } from '@starter/ui';
import { apiRequest } from '../../services/api';
import { supabaseConfigured } from '../../lib/supabase/config';

const difficultyNames = { easy: 'Dễ', medium: 'Trung bình', hard: 'Nâng cao' };
const statusNames = { draft: 'Bản nháp', published: 'Đã xuất bản', archived: 'Đã lưu trữ' };

export function ProblemCatalog({ teacher = false, classroomId }: { teacher?: boolean; classroomId?: string | undefined }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [localFilters, setLocalFilters] = useState({ search: '', topic: '', difficulty: '', page: '1' });

  const searchValue = classroomId ? localFilters.search : (searchParams.get('search') ?? '');
  const topicValue = classroomId ? localFilters.topic : (searchParams.get('topic') ?? '');
  const difficultyValue = classroomId ? localFilters.difficulty : (searchParams.get('difficulty') ?? '');
  const pageValue = classroomId ? localFilters.page : (searchParams.get('page') ?? '1');

  const params = new URLSearchParams();
  if (teacher) params.set('mine', 'true');
  if (classroomId) params.set('classroomId', classroomId);
  if (searchValue) params.set('search', searchValue);
  if (topicValue) params.set('topic', topicValue);
  if (difficultyValue) params.set('difficulty', difficultyValue);
  if (pageValue && pageValue !== '1') params.set('page', pageValue);

  const enabled = supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_API_URL);
  const principal = useQuery({ queryKey: ['me'], enabled: enabled && teacher, queryFn: () => apiRequest<UserSummary>('/auth/me') });
  const canTeach = principal.data?.data.roles.some((role) => role === 'teacher' || role === 'admin');
  const problems = useQuery({
    queryKey: ['problems', params.toString()],
    enabled: enabled && (!teacher || Boolean(canTeach)),
    queryFn: () => apiRequest<ProblemPage>(`/problems?${params.toString()}`),
  });
  const page = problems.data?.data;

  function setFilter(key: 'search' | 'topic' | 'difficulty' | 'page', value: string) {
    if (classroomId) {
      setLocalFilters((current) => ({
        ...current,
        [key]: value,
        ...(key !== 'page' ? { page: '1' } : {}),
      }));
      return;
    }
    const next = new URLSearchParams(searchParams.toString());
    if (value) next.set(key, value); else next.delete(key);
    if (key !== 'page') next.delete('page');
    router.replace(`${pathname}${next.size ? `?${next.toString()}` : ''}`);
  }

  function problemHref(item: ProblemSummary) {
    if (teacher) return `/teacher/problems/${item.id}`;
    return classroomId ? `/problems/${item.slug}?classroomId=${encodeURIComponent(classroomId)}` : `/problems/${item.slug}`;
  }

  if (teacher && !enabled) return <Alert type="warning" showIcon title="Cần cấu hình đăng nhập và API để quản lý bài." />;
  if (teacher && principal.isLoading) return <Card loading />;
  if (teacher && principal.error) return <Alert type="error" showIcon title="Không kiểm tra được quyền giáo viên" description={principal.error.message} action={<Button onClick={() => void principal.refetch()}>Thử lại</Button>} />;
  if (teacher && !canTeach) return <Result status="403" title="Chỉ giáo viên được quản lý bài" extra={<Link href="/classrooms">Về lớp học</Link>} />;

  return <Space orientation="vertical" size="large" style={{ width: '100%' }}>
    {!classroomId && (
      <PageHeader
        title={teacher ? 'Quản lý bài tập' : 'Kho bài tập'}
        description={teacher ? 'Soạn, lưu nháp, gán lớp được xem và xuất bản bài lập trình.' : 'Các bài tập được giao từ những lớp học bạn tham gia.'}
        extra={teacher ? <Link href="/teacher/problems/new"><Button type="primary" icon={<Plus size={16} />}>Tạo bài tập</Button></Link> : undefined}
      />
    )}
    {!enabled && <Alert type="warning" showIcon title="Cần cấu hình đăng nhập và API để xem bài tập." />}
    {problems.error && <Alert type="error" showIcon title="Không tải được bài tập" description={problems.error.message} action={<Button onClick={() => void problems.refetch()}>Thử lại</Button>} />}
    <Card>
      <Space wrap style={{ marginBottom: 18 }}>
        <Input.Search key={`search-${searchValue}`} defaultValue={searchValue} onSearch={(value) => setFilter('search', value.trim())} placeholder="Tìm tên hoặc mã bài" aria-label="Tìm bài tập" style={{ width: 270 }} />
        <Input.Search key={`topic-${topicValue}`} defaultValue={topicValue} onSearch={(value) => setFilter('topic', value.trim())} placeholder="Chủ đề" aria-label="Lọc theo chủ đề" style={{ width: 200 }} />
        <Select allowClear placeholder="Độ khó" aria-label="Lọc theo độ khó" value={difficultyValue || undefined} onChange={(value) => setFilter('difficulty', value ?? '')} style={{ width: 150 }} options={Object.entries(difficultyNames).map(([value, label]) => ({ value, label }))} />
      </Space>
      <Table<ProblemSummary> rowKey="id" dataSource={page?.items ?? []} loading={problems.isLoading} pagination={false} scroll={{ x: 720 }} locale={{ emptyText: <Empty description={teacher ? 'Chưa có bài tập. Hãy tạo bài đầu tiên.' : 'Lớp này chưa được giao bài tập nào.'} /> }} columns={[
        { title: 'Bài tập', render: (_value, item) => <Space orientation="vertical" size={0}><Link href={problemHref(item)}><strong>{item.title}</strong></Link><span style={{ color: 'var(--school-muted)', fontSize: 12 }}>{item.slug}</span></Space> },
        { title: 'Chủ đề', dataIndex: 'topic' },
        { title: 'Độ khó', dataIndex: 'difficulty', render: (value: ProblemSummary['difficulty']) => <Tag color={value === 'easy' ? 'green' : value === 'medium' ? 'orange' : 'red'}>{difficultyNames[value]}</Tag> },
        ...(teacher
          ? [{ title: 'Trạng thái', dataIndex: 'status', render: (value: ProblemSummary['status']) => <Tag>{statusNames[value]}</Tag> }]
          : [{
              title: 'Trạng thái',
              dataIndex: 'myStatus',
              render: (value: ProblemSummary['myStatus']) =>
                value === 'passed'
                  ? <Tag color="success">Đã đạt</Tag>
                  : value === 'attempted'
                    ? <Tag color="processing">Chưa đạt</Tag>
                    : <Tag>Chưa làm</Tag>,
            }]),
        { title: '', render: (_value, item) => <Link href={problemHref(item)}>{teacher ? 'Chỉnh sửa →' : 'Mở bài →'}</Link> },
      ]} />
      {(page?.total ?? 0) > (page?.pageSize ?? 12) && <Pagination style={{ marginTop: 20, textAlign: 'right' }} current={page?.page ?? 1} pageSize={page?.pageSize ?? 12} total={page?.total ?? 0} onChange={(nextPage) => setFilter('page', String(nextPage))} />}
    </Card>
  </Space>;
}
