'use client';
import { Button, Result } from 'antd';
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) { return <Result status="500" title="Đã xảy ra lỗi" subTitle="Vui lòng thử lại sau." extra={<Button onClick={reset}>Thử lại</Button>} />; }
