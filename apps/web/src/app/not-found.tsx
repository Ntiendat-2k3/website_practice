import Link from 'next/link';
import { Button, Result } from 'antd';
export default function NotFound() { return <Result status="404" title="Không tìm thấy trang" subTitle="Trang bạn đang tìm không tồn tại." extra={<Link href="/dashboard"><Button type="primary">Về trang tổng quan</Button></Link>} />; }
