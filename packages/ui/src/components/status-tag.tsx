import { Tag } from 'antd';

export function StatusTag({ status }: { status: 'active' | 'archived' }) {
  return <Tag color={status === 'active' ? 'success' : 'default'}>{status === 'active' ? 'Đang hoạt động' : 'Đã lưu trữ'}</Tag>;
}
