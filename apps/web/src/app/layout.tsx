import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { AppProviders } from '../providers/app-providers';
import '@starter/ui/tokens.css';
import './globals.css';

const font = localFont({
  src: [
    { path: './fonts/BeVietnamPro-Regular.ttf', weight: '400', style: 'normal' },
    { path: './fonts/BeVietnamPro-Medium.ttf', weight: '500', style: 'normal' },
    { path: './fonts/BeVietnamPro-SemiBold.ttf', weight: '600', style: 'normal' },
    { path: './fonts/BeVietnamPro-Bold.ttf', weight: '700', style: 'normal' },
  ],
  variable: '--font-be-vietnam-pro',
  display: 'swap',
});
export const metadata: Metadata = { title: 'CodeLab Classroom', description: 'Không gian luyện lập trình Python, soạn bài và quản lý lớp học.' };

function safeOrigin(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.origin : null;
  } catch {
    return null;
  }
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const preconnectOrigins = Array.from(
    new Set([safeOrigin(process.env.NEXT_PUBLIC_SUPABASE_URL), safeOrigin(process.env.NEXT_PUBLIC_API_URL)].filter((v): v is string => Boolean(v))),
  );
  // Bỏ qua cảnh báo hydration trên <html> do extension trình duyệt tự chèn thuộc tính trước khi React hydrate.
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        {preconnectOrigins.map((origin) => (
          <link key={origin} rel="preconnect" href={origin} crossOrigin="" />
        ))}
      </head>
      <body className={font.variable}>
        <AntdRegistry>
          <AppProviders>{children}</AppProviders>
        </AntdRegistry>
      </body>
    </html>
  );
}
