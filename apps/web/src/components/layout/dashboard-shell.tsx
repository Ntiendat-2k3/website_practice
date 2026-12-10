'use client';

import { createContext, useContext, useState, type ReactNode } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { App, Avatar, Breadcrumb, Button, Drawer, Dropdown, Grid, Input, Layout, Menu, Space, Typography } from 'antd';
import { BookOpenCheck, ChevronDown, Code2, GraduationCap, LayoutDashboard, LogOut, Menu as MenuIcon, PanelLeftClose, PanelLeftOpen, Play, Settings, Shield, UserRound } from 'lucide-react';
import { getSupabaseBrowser } from '../../lib/supabase/browser';
import { supabaseConfigured } from '../../lib/supabase/config';
import { useQueryClient } from '@tanstack/react-query';
import { ThemeSwitcher } from './theme-switcher';

const MascotBuddy = dynamic(() => import('./mascot-buddy').then((m) => m.MascotBuddy), { ssr: false });
import { useColorMode } from '../../providers/app-providers';
import { useQuery } from '@tanstack/react-query';
import type { UserSummary } from '@starter/shared';
import { apiRequest } from '../../services/api';
import { accountName } from '@starter/shared';
import styles from './dashboard-shell.module.css';

const SidebarFocusContext = createContext<(active: boolean) => void>(() => undefined);

/** Hook báo hiệu cho DashboardShell tự động thu gọn thanh bên khi đang làm bài tập hoặc luyện đề. */
export function useSidebarFocus() {
  return useContext(SidebarFocusContext);
}

const links = [
  { key: '/dashboard', title: 'Tổng quan', icon: <LayoutDashboard size={18} /> },
  { key: '/classrooms', title: 'Lớp học', icon: <GraduationCap size={18} /> },
  { key: '/visualizer', title: 'Mô tả thuật toán', icon: <Play size={18} /> },
  { key: '/profile', title: 'Hồ sơ', icon: <UserRound size={18} /> },
  { key: '/settings', title: 'Cài đặt', icon: <Settings size={18} /> },
];

export function DashboardShell({ children, email }: { children: ReactNode; email?: string | undefined }) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();
  const screens = Grid.useBreakpoint();
  const mobile = !screens.md;
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [practiceActive, setPracticeActive] = useState(false);
  const [manualOverride, setManualOverride] = useState<{ key: string; value: boolean } | null>(null);
  const { mode } = useColorMode();
  const principal = useQuery({ queryKey: ['me'], enabled: supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_API_URL), queryFn: () => apiRequest<UserSummary>('/auth/me') });
  const canTeach = principal.data?.data.roles.some((role) => role === 'teacher' || role === 'admin');
  const menuLinks = [...links,
    ...(canTeach ? [{ key: '/teacher/problems', title: 'Quản lý bài tập', icon: <BookOpenCheck size={18} /> }] : []),
    ...(principal.data?.data.roles.includes('admin') ? [{ key: '/admin/users', title: 'Tài khoản', icon: <Shield size={18} /> }] : []),
  ];
  const isProblemSession = /^\/problems\/[^/]+/.test(pathname);
  const inFocusSession = isProblemSession || practiceActive;
  const focusKey = `${pathname}:${practiceActive ? '1' : '0'}`;
  const effectiveCollapsed = manualOverride && manualOverride.key === focusKey
    ? manualOverride.value
    : (inFocusSession ? true : collapsed);
  const effectiveDrawerOpen = manualOverride && manualOverride.key === focusKey
    ? open
    : (inFocusSession ? false : open);

  const selectedKey = pathname.startsWith('/classrooms/') || pathname.startsWith('/problems') ? '/classrooms' : pathname.startsWith('/teacher/problems/') ? '/teacher/problems' : pathname;
  const pageTitle = menuLinks.find((link) => link.key === selectedKey)?.title ?? 'Tổng quan';
  async function logout() {
    if (supabaseConfigured) {
      const { error } = await getSupabaseBrowser().auth.signOut();
      if (error) { void message.error('Không thể đăng xuất. Vui lòng thử lại.'); return; }
    }
    queryClient.clear();
    router.push('/login'); router.refresh();
  }
  const navigation = <>
    <Link href="/dashboard" className={styles.brand} onClick={() => setOpen(false)}><span className={styles.brandMark}><Code2 size={23} aria-hidden="true" /></span>{!(effectiveCollapsed && !mobile) && <span>CodeLab<span className={styles.brandDot}> Classroom</span><small>HỌC · CODE · TIẾN BỘ</small></span>}</Link>
    {!(effectiveCollapsed && !mobile) && <span className={styles.navCaption}>ĐIỀU HƯỚNG</span>}
    <Menu mode="inline" selectedKeys={[selectedKey]} items={menuLinks.map((link) => ({ key: link.key, icon: link.icon, label: <Link href={link.key}>{link.title}</Link> }))} onClick={() => setOpen(false)} className={styles.menu} />
    {!(effectiveCollapsed && !mobile) && <div className={styles.sidebarNote}><span>Không gian làm việc</span><strong>Học lập trình bằng thực hành</strong></div>}
  </>;
  return <SidebarFocusContext.Provider value={setPracticeActive}>
    <Layout className={styles.root}>
      {mobile ? <Drawer title="Điều hướng" placement="left" open={effectiveDrawerOpen} onClose={() => setOpen(false)} styles={{ body: { padding: 0 } }}>{navigation}</Drawer>
        : <Layout.Sider width={252} collapsedWidth={80} collapsed={effectiveCollapsed} trigger={null} theme={mode} className={styles.sider}>{navigation}</Layout.Sider>}
      <Layout>
        <Layout.Header className={styles.header}>
          <Space>{mobile ? <Button aria-label="Mở điều hướng" aria-expanded={effectiveDrawerOpen} icon={<MenuIcon size={18} />} onClick={() => { if (inFocusSession) setManualOverride({ key: focusKey, value: true }); setOpen(true); }} /> : <Button aria-label={effectiveCollapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'} aria-expanded={!effectiveCollapsed} icon={effectiveCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />} onClick={() => { if (inFocusSession) { setManualOverride({ key: focusKey, value: !effectiveCollapsed }); } else { setManualOverride(null); setCollapsed(!collapsed); } }} />}
            {mobile ? <strong className={styles.mobileTitle}>{pageTitle}</strong> : <Breadcrumb items={[{ title: 'CodeLab' }, { title: pageTitle }]} />}</Space>
          <Space><Input.Search className={styles.headerSearch} placeholder="Tìm bài tập..." aria-label="Tìm bài tập" onSearch={(value) => router.push(`/problems?search=${encodeURIComponent(value.trim())}`)} /><ThemeSwitcher /><Dropdown menu={{ items: [{ key: 'profile', label: <Link href="/profile">Hồ sơ</Link>, icon: <UserRound size={16} /> }, { key: 'logout', label: 'Đăng xuất', icon: <LogOut size={16} />, onClick: () => void logout() }] }}><Button type="text" aria-label="Tài khoản"><Avatar size="small" icon={<UserRound size={16} />} /> <span className={styles.email}>{email ? accountName(email) : 'Khách'}</span> <ChevronDown size={14} /></Button></Dropdown></Space>
        </Layout.Header>
        <Layout.Content className={styles.content}>{children}</Layout.Content>
        <Layout.Footer className={styles.footer}><Typography.Text type="secondary">CodeLab · Hệ thống quản lý học tập</Typography.Text></Layout.Footer>
      </Layout>
      <MascotBuddy />
    </Layout>
  </SidebarFocusContext.Provider>;
}
