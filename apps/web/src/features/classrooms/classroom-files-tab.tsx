'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert, App, Button, Card, Empty, Form, Input, Modal, Popconfirm, Skeleton, Space, Tag, Typography, Upload } from 'antd';
import { FileText, Plus, Trash2, Upload as UploadIcon } from 'lucide-react';
import type { ClassroomFileInput, ClassroomFileItem, ProblemSolution } from '@starter/shared';
import { apiRequest } from '../../services/api';
import { getSupabaseBrowser } from '../../lib/supabase/browser';
import { useMascotActions } from '../../providers/mascot-provider';
import { formatFileSize, parseAndValidateSolutionFile } from '../problems/solution-file';

const SolutionPreview = dynamic(() => import('../../components/common/solution-preview').then((m) => m.SolutionPreview), {
  ssr: false,
  loading: () => <Skeleton active paragraph={{ rows: 5 }} />,
});

const formatLabels: Record<ProblemSolution['format'], string> = {
  markdown: 'Markdown',
  pdf: 'PDF',
  docx: 'Word (.docx)',
  doc: 'Word (.doc)',
};

function ClassroomFileUploadForm({
  busy,
  onCancel,
  onSubmit,
  onNotify,
}: {
  busy: boolean;
  onCancel: () => void;
  onSubmit: (input: ClassroomFileInput) => void;
  onNotify: (kind: 'success' | 'error', text: string) => void;
}) {
  const [form] = Form.useForm<{ title: string }>();
  const [uploading, setUploading] = useState(false);
  const [pickedFile, setPickedFile] = useState<ProblemSolution | null>(null);

  async function handlePickFile(rawFile: File) {
    setUploading(true);
    try {
      const parsed = await parseAndValidateSolutionFile(rawFile);
      let filePayload: ProblemSolution;
      if (parsed.format === 'markdown') {
        filePayload = parsed;
      } else {
        const { data: uploadTarget } = await apiRequest<{ bucket: string; path: string; token: string }>('/storage/upload-url', {
          method: 'POST',
          body: JSON.stringify({ fileName: rawFile.name }),
        });
        const { error: uploadError } = await getSupabaseBrowser()
          .storage
          .from(uploadTarget.bucket)
          .uploadToSignedUrl(uploadTarget.path, uploadTarget.token, rawFile, { contentType: parsed.mimeType });
        if (uploadError) throw new Error(uploadError.message || 'Không tải được tệp lên kho lưu trữ.');
        filePayload = {
          format: parsed.format,
          fileName: parsed.fileName,
          mimeType: parsed.mimeType,
          sizeBytes: parsed.sizeBytes,
          storagePath: uploadTarget.path,
        };
      }
      setPickedFile(filePayload);
      const currentTitle = String(form.getFieldValue('title') ?? '').trim();
      if (!currentTitle) {
        form.setFieldValue('title', rawFile.name.replace(/\.(md|markdown|pdf|docx?)$/i, ''));
      }
      onNotify('success', `Đã nạp tệp ${rawFile.name}.`);
    } catch (error) {
      onNotify('error', error instanceof Error ? error.message : 'Không xử lý được tệp.');
    } finally {
      setUploading(false);
    }
    return Upload.LIST_IGNORE;
  }

  function handleFinish(values: { title: string }) {
    if (!pickedFile) {
      onNotify('error', 'Vui lòng chọn tệp .md, .pdf, .docx hoặc .doc.');
      return;
    }
    onSubmit({ title: values.title.trim(), file: pickedFile });
  }

  return (
    <Form form={form} layout="vertical" onFinish={handleFinish}>
      <Form.Item name="title" label="Tiêu đề tài liệu" rules={[{ required: true, whitespace: true, max: 160 }]}>
        <Input maxLength={160} placeholder="Ví dụ: Đề cương ôn tập Bubble Sort" />
      </Form.Item>
      <Form.Item label="Chọn file (.md, .pdf, .docx, .doc)" required>
        <Space orientation="vertical" style={{ width: '100%' }}>
          <Upload accept=".md,.markdown,.pdf,.doc,.docx" showUploadList={false} disabled={uploading} beforeUpload={handlePickFile}>
            <Button icon={<UploadIcon size={16} />} loading={uploading}>
              {pickedFile ? 'Chọn file khác' : 'Tải file lên'}
            </Button>
          </Upload>
          {pickedFile && (
            <Typography.Text type="secondary">
              Đã chọn: <strong>{pickedFile.fileName}</strong> ({formatLabels[pickedFile.format]}
              {pickedFile.format !== 'markdown' ? ` · ${formatFileSize(pickedFile.sizeBytes)}` : ''})
            </Typography.Text>
          )}
        </Space>
      </Form.Item>
      <Space style={{ justifyContent: 'flex-end', width: '100%' }}>
        <Button onClick={onCancel}>Hủy</Button>
        <Button type="primary" htmlType="submit" loading={busy} disabled={uploading || !pickedFile}>
          Lưu tài liệu
        </Button>
      </Space>
    </Form>
  );
}

/** Tab Upload file trong lớp học: giáo viên đăng .md/.pdf/.docx/.doc và cả lớp xem preview trực tiếp. */
export function ClassroomFilesTab({ classroomId, canManage }: { classroomId: string; canManage: boolean }) {
  const { message } = App.useApp();
  const { celebrate } = useMascotActions();
  const queryClient = useQueryClient();
  const [uploadOpen, setUploadOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const files = useQuery({
    queryKey: ['classroom-files', classroomId],
    queryFn: () => apiRequest<ClassroomFileItem[]>(`/classrooms/${classroomId}/files`),
  });

  const createMutation = useMutation({
    mutationFn: (input: ClassroomFileInput) =>
      apiRequest<ClassroomFileItem>(`/classrooms/${classroomId}/files`, {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: async ({ data }) => {
      setUploadOpen(false);
      setSelectedId(data.id);
      await queryClient.invalidateQueries({ queryKey: ['classroom-files', classroomId] });
      void message.success('Đã thêm tài liệu vào lớp');
      celebrate('Đã đăng tài liệu mới lên lớp học!');
    },
    onError: (error) => void message.error(error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (fileId: string) => apiRequest<void>(`/classrooms/${classroomId}/files/${fileId}`, { method: 'DELETE' }),
    onSuccess: async (_data, deletedId) => {
      if (selectedId === deletedId) setSelectedId(null);
      await queryClient.invalidateQueries({ queryKey: ['classroom-files', classroomId] });
      void message.success('Đã xóa tài liệu');
    },
    onError: (error) => void message.error(error.message),
  });

  const items = files.data?.data ?? [];
  const selectedItem = items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  return (
    <Space orientation="vertical" size="large" style={{ width: '100%' }}>
      {files.error && (
        <Alert
          type="error"
          showIcon
          title="Không tải được danh sách tài liệu"
          description={files.error.message}
          action={<Button onClick={() => void files.refetch()}>Thử lại</Button>}
        />
      )}

      <Card
        title="Tài liệu học tập (.md, .pdf, .docx)"
        extra={canManage ? (
          <Button type="primary" icon={<Plus size={16} />} onClick={() => setUploadOpen(true)}>
            Tải tài liệu lên
          </Button>
        ) : undefined}
      >
        {files.isLoading ? (
          <Skeleton active paragraph={{ rows: 3 }} />
        ) : items.length === 0 ? (
          <Empty description={canManage ? 'Chưa có tài liệu nào. Hãy tải lên file .md, .pdf hoặc .docx.' : 'Giáo viên chưa đăng tài liệu nào cho lớp này.'} />
        ) : (
          <Space orientation="vertical" size="small" style={{ width: '100%' }}>
            {items.map((item) => {
              const active = selectedItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedId(item.id)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      setSelectedId(item.id);
                    }
                  }}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '12px 14px',
                    borderRadius: 12,
                    cursor: 'pointer',
                    border: `1px solid ${active ? 'var(--school-blue)' : 'var(--school-line)'}`,
                    background: active ? 'color-mix(in srgb, var(--school-blue) 8%, var(--school-paper))' : 'var(--school-paper)',
                  }}
                >
                  <Space wrap>
                    <FileText size={16} aria-hidden="true" />
                    <strong>{item.title}</strong>
                    <Tag color="blue">{formatLabels[item.file.format]}</Tag>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>{item.file.fileName}</Typography.Text>
                  </Space>
                  {canManage && (
                    <Space onClick={(event) => event.stopPropagation()}>
                      <Popconfirm title={`Xóa tài liệu "${item.title}"?`} onConfirm={() => deleteMutation.mutate(item.id)}>
                        <Button size="small" danger icon={<Trash2 size={14} />} loading={deleteMutation.isPending}>
                          Xóa
                        </Button>
                      </Popconfirm>
                    </Space>
                  )}
                </div>
              );
            })}
          </Space>
        )}
      </Card>

      {selectedItem && (
        <Card title={`Xem trước: ${selectedItem.title}`}>
          <SolutionPreview
            solution={selectedItem.file}
            downloadPath={`/classrooms/${classroomId}/files/${selectedItem.id}/download`}
          />
        </Card>
      )}

      <Modal
        title="Tải tài liệu lên lớp học"
        open={uploadOpen}
        onCancel={() => setUploadOpen(false)}
        footer={null}
        destroyOnHidden
      >
        {uploadOpen && (
          <ClassroomFileUploadForm
            busy={createMutation.isPending}
            onCancel={() => setUploadOpen(false)}
            onSubmit={(input) => createMutation.mutate(input)}
            onNotify={(kind, text) => void message[kind](text)}
          />
        )}
      </Modal>
    </Space>
  );
}
