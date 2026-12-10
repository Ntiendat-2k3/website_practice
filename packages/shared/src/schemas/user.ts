import { z } from 'zod';

export const userSummarySchema = z.object({
  id: z.uuid(),
  email: z.email(),
  role: z.enum(['member', 'admin']),
  roles: z.array(z.enum(['student', 'teacher', 'admin'])),
});

export type UserSummary = z.infer<typeof userSummarySchema>;

export type LearningBadge = {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  progressLabel: string;
  category: 'streak' | 'problems' | 'practice' | 'topic';
};

export type LearningProgressSummary = {
  streakDays: number;
  bestStreakDays: number;
  activeDaysLast14: Array<{ date: string; count: number }>;
  problemsPassed: number;
  problemsAttempted: number;
  practiceSubmitted: number;
  totalSubmissions: number;
  earnedBadgeCount: number;
  badges: LearningBadge[];
};
