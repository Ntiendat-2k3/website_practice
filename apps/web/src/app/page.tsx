import Link from 'next/link';
import { ArrowRight, BookOpenCheck, Code2, GraduationCap, ShieldCheck } from 'lucide-react';
import styles from './landing.module.css';

export default function Home() {
  return <main className={styles.page}>
    <header className={styles.header}>
      <Link href="/" className={styles.brand}><span className={styles.brandIcon}><Code2 size={22} aria-hidden="true" /></span>CodeLab <span>Classroom</span></Link>
      <Link href="/login" className={styles.login}>Đăng nhập <ArrowRight size={17} aria-hidden="true" /></Link>
    </header>
    <section className={styles.hero}>
      <div>
        <p className={styles.eyebrow}>LEARN · CODE · IMPROVE</p>
        <h1>Học lập trình <span>bằng thực hành</span>, không chỉ lý thuyết.</h1>
        <p className={styles.description}>CodeLab Classroom kết nối lớp học, bài tập Python và hành trình luyện tập trong một không gian dễ theo dõi.</p>
        <Link href="/login" className={styles.primary}>Bắt đầu học tập <ArrowRight size={18} aria-hidden="true" /></Link>
      </div>
      <div className={styles.codeCard} aria-label="Ví dụ mã Python">
        <div className={styles.codeHeader}><span>⌘ main.py</span><span>Python 3</span></div>
        <pre>{'def sap_xep_tang(ds):\n    a = ds.copy()\n    for i in range(len(a) - 1):\n        for j in range(len(a) - 1 - i):\n            if a[j] > a[j + 1]:\n                a[j], a[j + 1] = a[j + 1], a[j]\n    return a\n\nprint(sap_xep_tang([8, 5, 9, 6, 7]))'}</pre>
        <p>✓ [5, 6, 7, 8, 9]</p>
      </div>
    </section>
    <section className={styles.features} aria-label="Không gian học tập">
      <article><Code2 size={25} aria-hidden="true" /><h2>Kho bài tập</h2><p>Đọc đề Markdown, khám phá chủ đề và chuẩn bị lời giải Python.</p></article>
      <article><BookOpenCheck size={25} aria-hidden="true" /><h2>Soạn bài cho lớp</h2><p>Giáo viên tạo bài, kiểm tra test case và công bố nội dung theo quyền truy cập.</p></article>
      <article><GraduationCap size={25} aria-hidden="true" /><h2>Quản lý lớp học</h2><p>Tham gia bằng mã, duyệt thành viên và theo dõi lớp được phân quyền.</p></article>
      <article><ShieldCheck size={25} aria-hidden="true" /><h2>Tài khoản được cấp</h2><p>Quản trị viên cấp tài khoản và vai trò; dữ liệu riêng tư được kiểm tra tại API.</p></article>
    </section>
  </main>;
}
