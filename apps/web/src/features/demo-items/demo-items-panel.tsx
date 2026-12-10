'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Empty, Form, Input, Modal, Popconfirm, Select, Space, Table, Typography } from 'antd';
import type { TableProps } from 'antd';
import { Plus, RotateCw } from 'lucide-react';
import { demoItemInputSchema, type DemoItem, type DemoItemInput, type PageMeta } from '@starter/shared';
import { PageHeader, StatusTag } from '@starter/ui';
import { apiRequest } from '../../services/api';
import { supabaseConfigured } from '../../lib/supabase/config';
import { validationMessage } from '../../lib/validation-message';

type SortOrder = 'asc' | 'desc';

export function DemoItemsPanel() {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState<'createdAt' | 'title'>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [editing, setEditing] = useState<DemoItem | 'new' | null>(null);
  const [form] = Form.useForm();
  const { message } = App.useApp();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ['demo-items', page, pageSize, search, status, sortBy, sortOrder],
    enabled: supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_API_URL),
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize), sortBy, sortOrder });
      if (search) params.set('search', search);
      if (status) params.set('status', status);
      return apiRequest<DemoItem[]>(`/demo-items?${params}`);
    },
  });
  const save = useMutation({
    mutationFn: ({ id, input }: { id?: string; input: DemoItemInput }) => apiRequest<DemoItem>(id ? `/demo-items/${id}` : '/demo-items', { method: id ? 'PATCH' : 'POST', body: JSON.stringify(input) }),
    onSuccess: async () => { setEditing(null); await queryClient.invalidateQueries({ queryKey: ['demo-items'] }); void message.success('Đã lưu mục mẫu'); },
    onError: (error) => void message.error(error.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => apiRequest<void>(`/demo-items/${id}`, { method: 'DELETE' }),
    onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ['demo-items'] }); void message.success('Đã xóa mục mẫu'); },
    onError: (error) => void message.error(error.message),
  });
  function openEditor(item: DemoItem | 'new') {
    setEditing(item);
    form.setFieldsValue(item === 'new' ? { title: '', description: '', status: 'active' } : item);
  }
  function submit(values: DemoItemInput) {
    const parsed = demoItemInputSchema.safeParse(values);
    if (!parsed.success) { form.setFields(parsed.error.issues.map((issue) => ({ name: issue.path.map(String), errors: [validationMessage(issue)] }))); return; }
    save.mutate({ ...(editing && editing !== 'new' ? { id: editing.id } : {}), input: parsed.data });
  }
  const columns: TableProps<DemoItem>['columns'] = [
    { title: 'Tiêu đề', dataIndex: 'title', sorter: true, render: (value: string) => <Typography.Text strong>{value}</Typography.Text> },
    { title: 'Trạng thái', dataIndex: 'status', render: (value: DemoItem['status']) => <StatusTag status={value} /> },
    { title: 'Ngày tạo', dataIndex: 'createdAt', sorter: true, render: (value: string) => new Date(value).toLocaleDateString('vi-VN') },
    { title: 'Thao tác', key: 'actions', render: (_value, item) => <Space><Button size="small" onClick={() => openEditor(item)}>Sửa</Button><Popconfirm title="Xóa mục này?" onConfirm={() => remove.mutate(item.id)}><Button size="small" danger>Xóa</Button></Popconfirm></Space> },
  ];
  return <Space orientation="vertical" size="large" style={{ width: '100%' }}>
    <PageHeader title="Danh sách mẫu" description="Khu vực thử thêm, tìm kiếm và quản lý mục trong CodeLab." extra={<Button type="primary" icon={<Plus size={16} />} disabled={!supabaseConfigured} onClick={() => openEditor('new')}>Thêm mục</Button>} />
    {!process.env.NEXT_PUBLIC_API_URL && <Alert type="warning" showIcon title="Chưa cấu hình địa chỉ API" />}
    {query.error && <Alert type="error" showIcon title="Không tải được danh sách" description={query.error.message} action={<Button icon={<RotateCw size={16} />} onClick={() => void query.refetch()}>Thử lại</Button>} />}
    <Space wrap><Input.Search aria-label="Tìm mục mẫu" placeholder="Tìm theo tiêu đề" allowClear onSearch={(value) => { setSearch(value); setPage(1); }} style={{ width: 260 }} /><Select aria-label="Lọc theo trạng thái" value={status} onChange={(value) => { setStatus(value); setPage(1); }} options={[{ value: '', label: 'Tất cả trạng thái' }, { value: 'active', label: 'Đang hoạt động' }, { value: 'archived', label: 'Đã lưu trữ' }]} style={{ width: 180 }} /></Space>
    <Table<DemoItem> rowKey="id" columns={columns} dataSource={query.data?.data ?? []} loading={query.isLoading} locale={{ emptyText: <Empty description="Chưa có mục nào" /> }} pagination={{ current: page, pageSize, total: (query.data?.meta as PageMeta | undefined)?.total ?? 0, showSizeChanger: true }} onChange={(pagination, _filters, sorter) => {
      setPage(pagination.current ?? 1); setPageSize(pagination.pageSize ?? 10);
      const current = Array.isArray(sorter) ? sorter[0] : sorter;
      if (current?.field === 'title' || current?.field === 'createdAt') { setSortBy(current.field); setSortOrder(current.order === 'ascend' ? 'asc' : 'desc'); }
    }} scroll={{ x: 680 }} />
    <Modal title={editing === 'new' ? 'Thêm mục mới' : 'Sửa mục'} open={editing !== null} onCancel={() => setEditing(null)} onOk={() => form.submit()} okButtonProps={{ loading: save.isPending }} destroyOnHidden>
      <Form form={form} layout="vertical" onFinish={(values) => submit(values as DemoItemInput)}>
        <Form.Item name="title" label="Tiêu đề" rules={[{ required: true, max: 160 }]}><Input maxLength={160} /></Form.Item>
        <Form.Item name="description" label="Mô tả"><Input.TextArea rows={4} maxLength={2000} /></Form.Item>
        <Form.Item name="status" label="Trạng thái"><Select options={[{ value: 'active', label: 'Đang hoạt động' }, { value: 'archived', label: 'Đã lưu trữ' }]} /></Form.Item>
      </Form>
    </Modal>
  </Space>;
}
