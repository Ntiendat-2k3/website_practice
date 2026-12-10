'use client';

import { useState } from 'react';
import { Alert, Button, Form, Input, Typography } from 'antd';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { BookOpenCheck, Code2, Sparkles } from 'lucide-react';
import { getSupabaseBrowser } from '../../lib/supabase/browser';
import { supabaseConfigured } from '../../lib/supabase/config';
import { loginInputSchema } from './auth-schema';
import { loginEmail } from '@starter/shared';
import { apiRequest, ApiRequestError } from '../../services/api';
import { useMascot } from '../../providers/mascot-provider';
import { CodeMascot } from '../../components/common/code-mascot';
import styles from './auth-form.module.css';

/** Chuyển lỗi xác thực thành thông báo có thể xử lý trên màn hình đăng nhập. */
function authErrorMessage(cause: unknown): string {
  const code = cause && typeof cause === 'object' && 'code' in cause ? cause.code : undefined;
  switch (code) {
    case 'invalid_credentials': return 'Tên đăng nhập hoặc mật khẩu chưa đúng. Vui lòng thử lại.';
    case 'email_not_confirmed': return 'Tài khoản chưa được kích hoạt. Vui lòng liên hệ quản trị viên.';
    default: return 'Không thể đăng nhập. Vui lòng thử lại hoặc liên hệ quản trị viên.';
  }
}

export function AuthForm() {
  const [form] = Form.useForm();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mood, speech, burstKey, celebrate, react, reset } = useMascot();

  async function submit(values: { username?: string; password?: string }) {
    setError('');
    const parsed = loginInputSchema.safeParse(values);
    if (!parsed.success) {
      form.setFields(parsed.error.issues.map((issue) => ({ name: issue.path.map(String), errors: [issue.message] })));
      react('oops', 'Điền đủ tên đăng nhập và mật khẩu nhé!');
      return;
    }
    setBusy(true);
    try {
      const supabase = getSupabaseBrowser();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: loginEmail(parsed.data.username),
        password: parsed.data.password,
      });
      if (signInError) throw signInError;
      if (process.env.NEXT_PUBLIC_API_URL) {
        try { await apiRequest('/auth/me'); }
        catch (cause) {
          if (!(cause instanceof ApiRequestError)) throw cause;
          if (cause.status === 401 || cause.status === 403) await supabase.auth.signOut();
          setError(cause.message);
          react('oops', 'Tài khoản chưa sẵn sàng hoặc hết phiên!');
          return;
        }
      }
      queryClient.clear();
      celebrate('Đăng nhập thành công! Cùng vào lớp học thôi!', { persistAcrossNavigation: true });
      router.push('/dashboard');
      router.refresh();
    } catch (cause) {
      setError(authErrorMessage(cause));
      react('oops', 'Ôi! Kiểm tra lại tên đăng nhập hoặc mật khẩu nhé.');
    }
    finally { setBusy(false); }
  }

  return <main className={styles.page}>
    <section className={styles.story} aria-label="Giới thiệu CodeLab">
      <Link className={styles.brand} href="/login"><span className={styles.brandIcon}><Code2 size={24} aria-hidden="true" /></span><span>CodeLab<span className={styles.brandDot}>.</span></span></Link>
      <div className={styles.storyContent}>
        <span className={styles.eyebrow}><Sparkles size={16} aria-hidden="true" /> KHÔNG GIAN QUẢN LÝ HỌC TẬP</span>
        <h1>Quản lý lớp học<br /><span>gọn gàng hơn</span><br />mỗi ngày.</h1>
        <p>Lớp học, thành viên và hoạt động học tập được sắp xếp ở một nơi để đội ngũ của bạn dễ theo dõi và vận hành.</p>
        <div className={styles.mascotStage}>
          <div className={styles.notebook} aria-hidden="true">
            <div className={styles.notebookRing} /><div className={styles.notebookRing} /><div className={styles.notebookRing} />
            <div className={styles.notebookHeading}><BookOpenCheck size={22} /> Sổ tay CodeLab</div>
            <div className={styles.notebookCode}><code>print(&quot;Xin chào CodeLab!&quot;)</code></div>
            <div className={styles.notebookLine} /><div className={styles.notebookLine} />
          </div>
          <button
            type="button"
            className={styles.mascotTrigger}
            aria-label="Nhấn để Bé Py chào bạn"
            onClick={() => celebrate('Bé Py đã sẵn sàng đồng hành cùng bạn!')}
          >
            {speech && <span className={styles.mascotSpeech}>{speech}</span>}
            <CodeMascot mood={mood} size={136} burstKey={burstKey} />
          </button>
        </div>
      </div>
      <span className={styles.storyFooter}>Mọi tài khoản được quản trị viên cấp và quản lý.</span>
    </section>
    <section className={styles.formSide} aria-label="Đăng nhập">
      <div className={styles.mobileBrand}>
        <span className={styles.brandIcon}><Code2 size={22} aria-hidden="true" /></span>
        <strong>CodeLab.</strong>
        <span className={styles.mobileMascot}><CodeMascot mood={mood} size={52} burstKey={burstKey} /></span>
      </div>
      <div className={styles.formCard}>
        <span className={styles.formEyebrow}>HỆ THỐNG QUẢN LÝ</span>
        <Typography.Title level={2} className={styles.formTitle ?? ''}>Chào mừng trở lại!</Typography.Title>
        <Typography.Paragraph className={styles.formDescription ?? ''}>Đăng nhập bằng tài khoản do quản trị viên cấp.</Typography.Paragraph>
        {!supabaseConfigured && <Alert type="warning" showIcon title="Chưa cấu hình đăng nhập" description="Vui lòng thêm URL và khóa công khai của Supabase vào tệp .env." className={styles.alert ?? ''} />}
        {error && <Alert type="error" showIcon title={error} className={styles.alert ?? ''} />}
        <Form form={form} layout="vertical" onFinish={(values) => void submit(values as { username?: string; password?: string })}>
          <Form.Item name="username" label="Tên đăng nhập" required>
            <Input
              autoComplete="username"
              placeholder="Nhập tên đăng nhập"
              onFocus={() => react('curious', 'Nhập tên đăng nhập của bạn nhé!', 0)}
              onBlur={() => { if (!busy) reset(); }}
            />
          </Form.Item>
          <Form.Item name="password" label="Mật khẩu" required>
            <Input.Password
              autoComplete="current-password"
              placeholder="Nhập mật khẩu"
              onFocus={() => react('shy', 'Bé Py che mắt rồi, yên tâm nhập nhé!', 0)}
              onBlur={() => { if (!busy) reset(); }}
            />
          </Form.Item>
          <Button type="primary" htmlType="submit" block loading={busy} disabled={!supabaseConfigured} className={styles.submit ?? ''}>Đăng nhập</Button>
        </Form>
      </div>
      <p className={styles.formFooter}>Cần tài khoản hoặc hỗ trợ đăng nhập? Liên hệ quản trị viên.</p>
    </section>
  </main>;
}
