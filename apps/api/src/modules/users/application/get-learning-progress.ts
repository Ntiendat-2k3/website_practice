import type { LearningBadge, LearningProgressSummary } from '@starter/shared';
import type { LearningProgressRepository, UserActivityRecord } from '../domain/learning-progress-repository.js';

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/** Chuyển mốc thời gian sang ngày YYYY-MM-DD theo múi giờ Việt Nam (UTC+7). */
export function toVietnamDateKey(date: Date): string {
  const shifted = new Date(date.getTime() + VN_OFFSET_MS);
  return shifted.toISOString().slice(0, 10);
}

function addDays(dateKey: string, delta: number): string {
  const ms = Date.parse(`${dateKey}T00:00:00.000Z`) + delta * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

/** Tính toán chuỗi ngày học (streak), hoạt động 14 ngày gần nhất và danh sách huy hiệu từ dữ liệu nộp bài. */
export function computeLearningProgress(
  activity: UserActivityRecord,
  now: Date = new Date(),
): LearningProgressSummary {
  const dailyCounts = new Map<string, number>();
  const passedProblemIds = new Set<string>();
  const attemptedProblemIds = new Set<string>();
  const sortingPassedIds = new Set<string>();
  const submittedPracticeIds = new Set<string>();

  for (const sub of activity.problemSubmissions) {
    const key = toVietnamDateKey(sub.createdAt);
    dailyCounts.set(key, (dailyCounts.get(key) ?? 0) + 1);
    attemptedProblemIds.add(sub.problemId);
    if (sub.status === 'passed') {
      passedProblemIds.add(sub.problemId);
      if (sub.topic.toLowerCase().includes('sắp xếp')) {
        sortingPassedIds.add(sub.problemId);
      }
    }
  }

  for (const sub of activity.practiceSubmissions) {
    const key = toVietnamDateKey(sub.createdAt);
    dailyCounts.set(key, (dailyCounts.get(key) ?? 0) + 1);
    submittedPracticeIds.add(sub.practiceSetId);
  }

  const todayKey = toVietnamDateKey(now);
  const yesterdayKey = addDays(todayKey, -1);

  const sortedDays = [...dailyCounts.keys()].sort();
  let bestStreakDays = 0;
  let running = 0;
  let prevDay: string | null = null;
  for (const day of sortedDays) {
    if (prevDay && addDays(prevDay, 1) === day) {
      running += 1;
    } else {
      running = 1;
    }
    if (running > bestStreakDays) bestStreakDays = running;
    prevDay = day;
  }

  let streakDays = 0;
  let cursor = dailyCounts.has(todayKey) ? todayKey : dailyCounts.has(yesterdayKey) ? yesterdayKey : null;
  while (cursor && dailyCounts.has(cursor)) {
    streakDays += 1;
    cursor = addDays(cursor, -1);
  }

  const activeDaysLast14: Array<{ date: string; count: number }> = [];
  for (let offset = -13; offset <= 0; offset += 1) {
    const dateKey = addDays(todayKey, offset);
    activeDaysLast14.push({ date: dateKey, count: dailyCounts.get(dateKey) ?? 0 });
  }

  const problemsPassed = passedProblemIds.size;
  const problemsAttempted = attemptedProblemIds.size;
  const practiceSubmitted = submittedPracticeIds.size;
  const totalSubmissions = activity.problemSubmissions.length + activity.practiceSubmissions.length;
  const sortingPassed = sortingPassedIds.size;

  const badges: LearningBadge[] = [
    {
      id: 'first-step',
      title: 'Bước khởi đầu',
      description: 'Hoàn thành lần nộp bài đầu tiên trong hệ thống.',
      earned: totalSubmissions >= 1,
      progressLabel: `${Math.min(1, totalSubmissions)}/1 lượt nộp`,
      category: 'problems',
    },
    {
      id: 'solver-5',
      title: 'Giải thuật vững vàng',
      description: 'Giải đạt toàn bộ test cho ít nhất 5 bài tập lập trình.',
      earned: problemsPassed >= 5,
      progressLabel: `${Math.min(5, problemsPassed)}/5 bài đạt`,
      category: 'problems',
    },
    {
      id: 'solver-10',
      title: 'Bậc thầy Tin 11',
      description: 'Giải đạt toàn bộ test cho ít nhất 10 bài tập lập trình.',
      earned: problemsPassed >= 10,
      progressLabel: `${Math.min(10, problemsPassed)}/10 bài đạt`,
      category: 'problems',
    },
    {
      id: 'streak-3',
      title: 'Chăm chỉ 3 ngày',
      description: 'Duy trì chuỗi thực hành ít nhất 3 ngày liên tiếp.',
      earned: bestStreakDays >= 3,
      progressLabel: `${Math.min(3, bestStreakDays)}/3 ngày`,
      category: 'streak',
    },
    {
      id: 'practice-finisher',
      title: 'Chiến binh luyện đề',
      description: 'Hoàn thành ít nhất 1 đề luyện tập trong lớp học.',
      earned: practiceSubmitted >= 1,
      progressLabel: `${Math.min(1, practiceSubmitted)}/1 đề`,
      category: 'practice',
    },
    {
      id: 'sort-master',
      title: 'Chuyên gia Sắp xếp',
      description: 'Hoàn thành ít nhất 5 bài thuộc chủ đề Sắp xếp.',
      earned: sortingPassed >= 5,
      progressLabel: `${Math.min(5, sortingPassed)}/5 bài Sắp xếp`,
      category: 'topic',
    },
  ];

  return {
    streakDays,
    bestStreakDays,
    activeDaysLast14,
    problemsPassed,
    problemsAttempted,
    practiceSubmitted,
    totalSubmissions,
    earnedBadgeCount: badges.filter((badge) => badge.earned).length,
    badges,
  };
}

/** Use case tổng hợp tiến độ học tập cá nhân cho người dùng hiện tại. */
export class GetLearningProgress {
  constructor(private readonly repository: LearningProgressRepository) {}

  async execute(userId: string): Promise<LearningProgressSummary> {
    const activity = await this.repository.getActivity(userId);
    return computeLearningProgress(activity);
  }
}
