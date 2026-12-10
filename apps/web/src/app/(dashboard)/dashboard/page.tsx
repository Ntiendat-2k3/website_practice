'use client';

/**
 * Trang Tổng quan học tập: hiển thị chỉ số bài/lớp, chuỗi ngày học (Streak 14 ngày),
 * hệ thống huy hiệu thành tích tương tác với Bé Py và phím tắt truy cập nhanh.
 */

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Alert, Card, Empty, Skeleton, Space, Statistic, Tag, Tooltip, Typography } from 'antd';
import { ArrowRight, Award, BookOpenCheck, Code2, Flame, GraduationCap, Play, Trophy, UserRound } from 'lucide-react';
import {
  accountName,
  type Classroom,
  type LearningProgressSummary,
  type ProblemPage,
  type UserSummary,
} from '@starter/shared';
import { apiRequest } from '../../../services/api';
import { supabaseConfigured } from '../../../lib/supabase/config';
import { useMascot } from '../../../providers/mascot-provider';
import { CodeMascot } from '../../../components/common/code-mascot';
import styles from './dashboard.module.css';

export default function DashboardPage() {
  const enabled = supabaseConfigured && Boolean(process.env.NEXT_PUBLIC_API_URL);
  const { mood, burstKey, celebrate } = useMascot();
  const me = useQuery({ queryKey: ['me'], enabled, queryFn: () => apiRequest<UserSummary>('/auth/me') });
  const classes = useQuery({ queryKey: ['classrooms'], enabled, queryFn: () => apiRequest<Classroom[]>('/classrooms') });
  const problems = useQuery({ queryKey: ['dashboard-problems'], enabled, queryFn: () => apiRequest<ProblemPage>('/problems?pageSize=3') });
  const progress = useQuery({
    queryKey: ['learning-progress'],
    enabled,
    queryFn: () => apiRequest<LearningProgressSummary>('/users/me/learning-progress'),
  });
  const teacher = me.data?.data.roles.some((role) => role === 'teacher' || role === 'admin');
  const myProblems = useQuery({ queryKey: ['dashboard-my-problems'], enabled: enabled && Boolean(teacher), queryFn: () => apiRequest<ProblemPage>('/problems?mine=true&pageSize=1') });
  const classCount = classes.data?.data.length ?? 0;
  const stats = progress.data?.data;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroCopy}>
          <span className={styles.eyebrow}>TỔNG QUAN HỌC TẬP</span>
          <h1>Chào mừng trở lại{me.data ? `, ${accountName(me.data.data.email)}` : ''}.</h1>
          <p>Tiếp tục khám phá bài tập Python, lớp học và mô phỏng thuật toán trực quan của bạn.</p>
          <div className={styles.heroActions}>
            <Link className={styles.heroAction} href="/classrooms">Vào lớp học <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link className={styles.heroSecondary} href="/visualizer"><Play size={16} aria-hidden="true" /> Mô tả thuật toán</Link>
          </div>
        </div>
        <div className={styles.heroArt}>
          <div className={styles.paper}>
            <span className={styles.paperTitle}><Code2 size={24} /> Python 3</span>
            <i /><i /><i />
            <span className={styles.paperSticker}>Học bằng thực hành</span>
            <button
              type="button"
              className={styles.heroMascot}
              aria-label="Bé Py — nhấn để cổ vũ"
              onClick={() => celebrate('Sẵn sàng chinh phục bài Python tiếp theo chưa?')}
            >
              <CodeMascot mood={mood} size={96} burstKey={burstKey} />
            </button>
          </div>
        </div>
      </section>

      {(me.error || classes.error || problems.error) && (
        <Alert type="error" showIcon title="Chưa tải đủ dữ liệu tổng quan" description={(me.error ?? classes.error ?? problems.error)?.message} />
      )}

      <section className={styles.stats} aria-label="Chỉ số hiện có">
        <Card className={styles.statCard ?? ''}>
          <Statistic title="Bài có thể xem" value={problems.data?.data.total ?? 0} loading={problems.isLoading} />
        </Card>
        <Card className={styles.statCard ?? ''}>
          <Statistic title="Lớp của tôi" value={classCount} loading={classes.isLoading} />
        </Card>
        {teacher ? (
          <Card className={styles.statCard ?? ''}>
            <Statistic title="Bài tôi soạn" value={myProblems.data?.data.total ?? 0} loading={myProblems.isLoading} />
          </Card>
        ) : (
          <Card className={styles.statCard ?? ''}>
            <Statistic
              title="Chuỗi ngày học"
              value={stats?.streakDays ?? 0}
              suffix="ngày"
              prefix={<Flame size={18} color="#f97316" />}
              loading={progress.isLoading}
            />
          </Card>
        )}
      </section>

      <section aria-labelledby="progress-title">
        <div className={styles.sectionHeading}>
          <span>ĐỘNG LỰC HỌC TẬP</span>
          <h2 id="progress-title">Chuỗi ngày thực hành &amp; Huy hiệu</h2>
        </div>
        <Space orientation="vertical" size="middle" style={{ width: '100%' }}>
          <Card loading={progress.isLoading}>
            <Space style={{ width: '100%', justifyContent: 'space-between' }} wrap>
              <Space wrap size={16}>
                <Tag color="orange" icon={<Flame size={13} />}>
                  {`Chuỗi hiện tại: ${stats?.streakDays ?? 0} ngày`}
                </Tag>
                <Tag color="gold" icon={<Trophy size={13} />}>
                  {`Kỷ lục: ${stats?.bestStreakDays ?? 0} ngày`}
                </Tag>
                <Tag color="green">
                  {`Bài tập đạt: ${stats?.problemsPassed ?? 0}`}
                </Tag>
                <Tag color="purple">
                  {`Đề đã nộp: ${stats?.practiceSubmitted ?? 0}`}
                </Tag>
              </Space>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                Hoạt động trong 14 ngày gần nhất
              </Typography.Text>
            </Space>
            <div className={styles.streakGrid}>
              {(stats?.activeDaysLast14 ?? []).map((day) => (
                <Tooltip key={day.date} title={`${day.date}: ${day.count} lượt nộp bài`}>
                  <div className={`${styles.streakDay} ${day.count > 0 ? styles.streakDayActive : ''}`}>
                    {day.date.slice(8)}
                  </div>
                </Tooltip>
              ))}
            </div>
          </Card>

          <div className={styles.badgeGrid}>
            {(stats?.badges ?? []).map((badge) => (
              <button
                key={badge.id}
                type="button"
                className={`${styles.badgeCard} ${badge.earned ? styles.badgeEarned : ''}`}
                onClick={() =>
                  celebrate(
                    badge.earned
                      ? `Tuyệt vời! Bạn đã mở khóa huy hiệu "${badge.title}"!`
                      : `Cố lên! Tiến độ "${badge.title}": ${badge.progressLabel}.`,
                  )
                }
              >
                <Space style={{ width: '100%', justifyContent: 'space-between' }}>
                  <Space size={8}>
                    <Award size={18} color={badge.earned ? '#10b981' : '#94a3b8'} />
                    <Typography.Text strong>{badge.title}</Typography.Text>
                  </Space>
                  <Tag color={badge.earned ? 'success' : 'default'}>
                    {badge.earned ? 'Đã đạt' : badge.progressLabel}
                  </Tag>
                </Space>
                <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                  {badge.description}
                </Typography.Text>
              </button>
            ))}
          </div>
        </Space>
      </section>

      <section className={styles.shortcuts} aria-labelledby="shortcut-title">
        <div className={styles.sectionHeading}><span>TRUY CẬP NHANH</span><h2 id="shortcut-title">Không gian của bạn</h2></div>
        <div className={styles.shortcutGrid}>
          <Link href="/classrooms" className={styles.shortcut}><span className={styles.shortcutIcon}><GraduationCap size={25} aria-hidden="true" /></span><strong>Lớp học &amp; Kho bài</strong><span>Vào lớp để xem kho bài tập, tài liệu và luyện đề</span><ArrowRight size={19} className={styles.shortcutArrow} aria-hidden="true" /></Link>
          <Link href="/visualizer" className={styles.shortcut}><span className={styles.shortcutIcon}><Play size={25} aria-hidden="true" /></span><strong>Mô tả thuật toán</strong><span>Tìm kiếm và chạy mô phỏng thuật toán trực quan</span><ArrowRight size={19} className={styles.shortcutArrow} aria-hidden="true" /></Link>
          {teacher && <Link href="/teacher/problems" className={styles.shortcut}><span className={styles.shortcutIcon}><BookOpenCheck size={25} aria-hidden="true" /></span><strong>Quản lý bài tập</strong><span>Soạn đề bằng Markdown và gán lớp được xem</span><ArrowRight size={19} className={styles.shortcutArrow} aria-hidden="true" /></Link>}
          <Link href="/profile" className={styles.shortcut}><span className={styles.shortcutIcon}><UserRound size={25} aria-hidden="true" /></span><strong>Hồ sơ của tôi</strong><span>Kiểm tra thông tin tài khoản</span><ArrowRight size={19} className={styles.shortcutArrow} aria-hidden="true" /></Link>
        </div>
      </section>

      <section aria-labelledby="recent-title">
        <div className={styles.sectionHeading}><span>BÀI TẬP</span><h2 id="recent-title">Mới cập nhật</h2></div>
        <Card>
          {problems.isLoading ? (
            <Skeleton active />
          ) : problems.data?.data.items.length ? (
            <Space orientation="vertical" style={{ width: '100%' }}>
              {problems.data.data.items.map((item) => (
                <div className={styles.recentRow} key={item.id}>
                  <Link href={`/problems/${item.slug}`}>{item.title}</Link>
                  <Tag>{item.topic}</Tag>
                </div>
              ))}
            </Space>
          ) : (
            <Empty description="Chưa có bài tập để hiển thị" />
          )}
        </Card>
      </section>
    </div>
  );
}
