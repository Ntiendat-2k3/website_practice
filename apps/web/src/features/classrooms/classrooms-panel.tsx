'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Empty, Form, Input, Modal, Radio, Space, Tag, Typography } from 'antd';
import { BookOpen, Plus, RotateCw } from 'lucide-react';
import { classroomInputSchema, type Classroom, type ClassroomInput, type UserSummary } from '@starter/shared';
import { PageHeader } from '@starter/ui';
import { apiRequest } from '../../services/api';
import { useMascotActions } from '../../providers/mascot-provider';
import { supabaseConfigured } from '../../lib/supabase/config';
import { validationMessage } from '../../lib/validation-message';
import styles from './classrooms-panel.module.css';

export function ClassroomsPanel() {
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [freshCode, setFreshCode] = useState<string | null>(null);
  const [createForm] = Form.useForm<ClassroomInput>();
  const [joinForm] = Form.useForm<{ joinCode: string }>();
  const { message } = App.useApp();
  const { celebrate } = useMascotActions();
  const queryClient = useQueryClient();
  const enabled = supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_API_URL);
  const principal = useQuery({ queryKey: ['me'], enabled, queryFn: () => apiRequest<UserSummary>('/auth/me') });
  const classrooms = useQuery({ queryKey: ['classrooms'], enabled, queryFn: () => apiRequest<Classroom[]>('/classrooms') });
  const canCreate = principal.data?.data.role === 'admin' || principal.data?.data.roles?.includes('teacher');
  const canJoin = principal.data?.data.role === 'member' || principal.data?.data.roles?.includes('student');
  const create = useMutation({
    mutationFn: (input: ClassroomInput) => apiRequest<Classroom & { joinCode: string }>('/classrooms', { method: 'POST', body: JSON.stringify(input) }),
    onSuccess: async ({ data }) => { setCreateOpen(false); createForm.resetFields(); setFreshCode(data.joinCode); await queryClient.invalidateQueries({ queryKey: ['classrooms'] }); void message.success('Đã tạo lớp'); celebrate('Lớp học mới đã sẵn sàng!'); },
    onError: (error) => void message.error(error.message),
  });
  const join = useMutation({
    mutationFn: (joinCode: string) => apiRequest<{ status: string }>('/classrooms/join', { method: 'POST', body: JSON.stringify({ joinCode }) }),
    onSuccess: async ({ data }) => { setJoinOpen(false); joinForm.resetFields(); await queryClient.invalidateQueries({ queryKey: ['classrooms'] }); const msg = data.status === 'pending' ? 'Đã gửi yêu cầu tham gia' : 'Đã tham gia lớp'; void message.success(msg); celebrate(`${msg}!`); },
    onError: (error) => void message.error(error.message),
  });
  return <Space orientation="vertical" size="large" style={{ width: '100%' }}>
    <PageHeader title="Lớp học" description="Quản lý lớp đang dạy và lớp đang học." extra={<Space wrap>
      {canJoin && <Button onClick={() => setJoinOpen(true)}>Tham gia bằng mã</Button>}
      {canCreate && <Button type="primary" icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>Tạo lớp</Button>}
    </Space>} />
    {!enabled && <Alert type="warning" showIcon title="Chưa cấu hình Supabase hoặc API" />}
    {principal.error && <Alert type="error" showIcon title="Không tải được quyền tài khoản" description={principal.error.message} action={<Button onClick={() => void principal.refetch()}>Thử lại</Button>} />}
    {classrooms.error && <Alert type="error" showIcon title="Không tải được lớp" description={classrooms.error.message} action={<Button icon={<RotateCw size={16} />} onClick={() => void classrooms.refetch()}>Thử lại</Button>} />}
    {classrooms.isLoading ? <Card loading /> : classrooms.data?.data.length ? <div className={styles.grid}>
      {classrooms.data.data.map((item) => <Link key={item.id} href={`/classrooms/${item.id}`} className={styles.cardLink ?? ''}>
        <Card hoverable className={styles.classCard ?? ''}>
          <span className={styles.classIcon}><BookOpen size={22} aria-hidden="true" /></span>
          <span className={styles.className}>{item.name}</span>
          <Typography.Text type="secondary">{item.classCode} · {item.schoolYear}</Typography.Text>
          {item.description && <Typography.Paragraph type="secondary" className={styles.description ?? ''}>{item.description}</Typography.Paragraph>}
          <Space wrap className={styles.tags ?? ''}><Tag>{item.memberStatus === 'owner' ? 'Giáo viên' : item.memberStatus === 'pending' ? 'Chờ duyệt' : 'Học sinh'}</Tag><Tag color={item.status === 'active' ? 'green' : 'default'}>{item.status === 'active' ? 'Đang hoạt động' : 'Đã lưu trữ'}</Tag></Space>
        </Card>
      </Link>)}
    </div> : <div className={styles.empty}><Empty description="Chưa có lớp học" /></div>}
    <Modal title="Tạo lớp" open={createOpen} onCancel={() => setCreateOpen(false)} onOk={() => createForm.submit()} okButtonProps={{ loading: create.isPending }} destroyOnHidden>
      <Form form={createForm} layout="vertical" initialValues={{ joinPolicy: 'open' }} onFinish={(values) => {
        const parsed = classroomInputSchema.safeParse(values);
        if (!parsed.success) { createForm.setFields(parsed.error.issues.map((issue) => ({ name: issue.path[0] as keyof ClassroomInput, errors: [validationMessage(issue)] }))); return; }
        create.mutate(parsed.data);
      }}>
        <Form.Item name="name" label="Tên lớp" rules={[{ required: true, max: 160 }]}><Input maxLength={160} /></Form.Item>
        <Form.Item name="classCode" label="Mã lớp" rules={[{ required: true, max: 32 }]}><Input maxLength={32} /></Form.Item>
        <Form.Item name="schoolYear" label="Niên khóa" rules={[{ required: true }]}><Input placeholder="2026–2027" maxLength={20} /></Form.Item>
        <Form.Item name="description" label="Mô tả"><Input.TextArea rows={3} maxLength={2000} /></Form.Item>
        <Form.Item name="joinPolicy" label="Cách tham gia"><Radio.Group options={[{ label: 'Vào ngay', value: 'open' }, { label: 'Chờ duyệt', value: 'approval' }]} /></Form.Item>
      </Form>
    </Modal>
    <Modal title="Tham gia lớp" open={joinOpen} onCancel={() => setJoinOpen(false)} onOk={() => joinForm.submit()} okButtonProps={{ loading: join.isPending }} destroyOnHidden>
      <Form form={joinForm} layout="vertical" onFinish={({ joinCode }) => join.mutate(joinCode ?? '')}>
        <Form.Item name="joinCode" label="Mã tham gia"><Input autoComplete="off" /></Form.Item>
      </Form>
    </Modal>
    <Modal title="Mã tham gia mới" open={freshCode !== null} onCancel={() => setFreshCode(null)} onOk={() => setFreshCode(null)} okText="Đã lưu mã" cancelButtonProps={{ style: { display: 'none' } }}>
      <Typography.Paragraph>Hãy sao chép mã này để gửi cho học sinh. Mã chỉ hiển thị một lần.</Typography.Paragraph>
      <Typography.Text copyable strong code>{freshCode}</Typography.Text>
    </Modal>
  </Space>;
}
