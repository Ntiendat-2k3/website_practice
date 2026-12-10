'use client';
import { useState } from 'react';
import { Alert, Button, Card, Checkbox, Col, DatePicker, Form, Input, Modal, Row, Select, Skeleton, Space, Typography } from 'antd';
import { PageHeader, StatusTag } from '@starter/ui';
import { CodeEditor } from '../../components/common/code-editor';
import { useColorMode } from '../../providers/app-providers';

export function DesignSystemShowcase() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('const loiChao: string = "Xin chào, CodeLab!";\nconsole.log(loiChao);');
  const { mode } = useColorMode();
  return <Space orientation="vertical" size="large" style={{ width: '100%' }}>
    <PageHeader title="Thư viện giao diện" description="Các thành phần và trạng thái giao diện đang dùng trong CodeLab." />
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={12}><Card title="Nút thao tác"><Space wrap><Button type="primary">Chính</Button><Button>Phụ</Button><Button danger>Xóa</Button><Button loading>Đang xử lý</Button><Button onClick={() => setOpen(true)}>Mở hộp thoại</Button></Space></Card></Col>
      <Col xs={24} lg={12}><Card title="Thông báo"><Space orientation="vertical" style={{ width: '100%' }}><Alert type="success" showIcon title="Thao tác đã hoàn tất" /><Alert type="error" showIcon title="Có lỗi cần kiểm tra" /><Space><StatusTag status="active" /><StatusTag status="archived" /></Space></Space></Card></Col>
      <Col xs={24} lg={12}><Card title="Biểu mẫu"><Form layout="vertical"><Form.Item label="Tên lớp" required><Input placeholder="Nhập tên lớp" /></Form.Item><Form.Item label="Chủ đề"><Select options={[{ label: 'Lập trình', value: 'programming' }, { label: 'Ôn tập', value: 'review' }]} /></Form.Item><Form.Item label="Ngày bắt đầu"><DatePicker style={{ width: '100%' }} /></Form.Item><Checkbox>Nhận thông báo</Checkbox></Form></Card></Col>
      <Col xs={24} lg={12}><Card title="Đang tải và danh sách trống"><Skeleton active paragraph={{ rows: 2 }} /><Typography.Text type="secondary">Chưa có dữ liệu. Hãy thay bộ lọc hoặc tạo mục mới.</Typography.Text></Card></Col>
      <Col span={24}><Card title="Trình soạn thảo mã"><CodeEditor value={code} onChange={(value) => setCode(value ?? '')} language="typescript" theme={mode === 'dark' ? 'vs-dark' : 'light'} height={320} /></Card></Col>
    </Row>
    <Modal title="Xác nhận thao tác" open={open} onCancel={() => setOpen(false)} onOk={() => setOpen(false)}>Hộp thoại này dùng màu sắc và kiểu chữ chung của CodeLab.</Modal>
  </Space>;
}
