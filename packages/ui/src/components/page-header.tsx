'use client';

import type { ReactNode } from 'react';
import { Flex, Typography } from 'antd';

export function PageHeader({ title, description, extra }: { title: string; description?: string; extra?: ReactNode }) {
  return <Flex justify="space-between" align="start" gap={16} wrap>
    <div><Typography.Title level={2} style={{ marginBottom: 4 }}>{title}</Typography.Title>{description && <Typography.Text type="secondary">{description}</Typography.Text>}</div>
    {extra}
  </Flex>;
}
