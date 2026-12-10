import { describe, expect, it } from 'vitest';
import { computeLearningProgress } from '../src/modules/users/application/get-learning-progress.js';

describe('learning progress streak and badges', () => {
  it('computes consecutive Vietnam-timezone streaks, 14-day window, and unlocked badges', () => {
    const now = new Date('2026-12-07T04:00:00.000Z'); // 11:00 sáng 2026-12-07 giờ VN
    const progress = computeLearningProgress(
      {
        problemSubmissions: [
          { problemId: 'p1', topic: 'Sắp xếp', status: 'passed', createdAt: new Date('2026-12-05T03:00:00.000Z') },
          { problemId: 'p2', topic: 'Sắp xếp', status: 'passed', createdAt: new Date('2026-12-06T03:00:00.000Z') },
          { problemId: 'p3', topic: 'Sắp xếp', status: 'passed', createdAt: new Date('2026-12-07T03:00:00.000Z') },
          { problemId: 'p4', topic: 'Sắp xếp', status: 'passed', createdAt: new Date('2026-12-07T03:05:00.000Z') },
          { problemId: 'p5', topic: 'Sắp xếp', status: 'passed', createdAt: new Date('2026-12-07T03:10:00.000Z') },
        ],
        practiceSubmissions: [
          { practiceSetId: 'ps1', createdAt: new Date('2026-12-07T03:20:00.000Z') },
        ],
      },
      now,
    );

    expect(progress.streakDays).toBe(3);
    expect(progress.bestStreakDays).toBe(3);
    expect(progress.activeDaysLast14).toHaveLength(14);
    expect(progress.problemsPassed).toBe(5);
    expect(progress.practiceSubmitted).toBe(1);
    expect(progress.earnedBadgeCount).toBe(5);
    expect(progress.badges.find((b) => b.id === 'streak-3')?.earned).toBe(true);
    expect(progress.badges.find((b) => b.id === 'sort-master')?.earned).toBe(true);
    expect(progress.badges.find((b) => b.id === 'solver-10')?.earned).toBe(false);
  });
});
