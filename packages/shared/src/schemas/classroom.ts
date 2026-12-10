import { z } from 'zod';
import { problemSolutionSchema, type ProblemSolution } from './problem.js';

export const classroomInputSchema = z.object({
  name: z.string().trim().min(1).max(160),
  classCode: z.string().trim().min(1).max(32),
  schoolYear: z.string().trim().min(4).max(20),
  description: z.string().trim().max(2000).nullable().optional(),
  joinPolicy: z.enum(['open', 'approval']).default('open'),
});

export const classroomUpdateSchema = classroomInputSchema.partial().extend({
  status: z.enum(['active', 'archived']).optional(),
}).refine((value) => Object.keys(value).length > 0, 'Provide at least one field');

export const classroomJoinSchema = z.object({ joinCode: z.string().trim().max(64) });

export const classroomSchema = classroomInputSchema.extend({
  id: z.uuid(),
  ownerId: z.uuid(),
  status: z.enum(['active', 'archived']),
  memberStatus: z.enum(['owner', 'pending', 'active']).optional(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export const classroomFileInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  file: problemSolutionSchema,
});

export const practiceMcqQuestionSchema = z.object({
  id: z.uuid(),
  type: z.literal('mcq'),
  promptMd: z.string().trim().min(1).max(20_000),
  options: z.array(z.string().trim().min(1).max(1000)).min(2).max(6),
  correctIndex: z.number().int().min(0).max(5),
  explanation: z.string().trim().max(2000).default(''),
  points: z.number().int().min(1).max(100).default(1),
}).refine((q) => q.correctIndex < q.options.length, 'Correct option index is out of range');

export const practiceEssayQuestionSchema = z.object({
  id: z.uuid(),
  type: z.literal('essay'),
  title: z.string().trim().min(1).max(160),
  promptMd: z.string().trim().min(1).max(50_000),
  starterCode: z.string().max(30_000).default(''),
  points: z.number().int().min(1).max(100).default(2),
  sourceProblemId: z.uuid().nullable().default(null),
});

export const practiceQuestionSchema = z.discriminatedUnion('type', [
  practiceMcqQuestionSchema,
  practiceEssayQuestionSchema,
]);

export const classroomPracticeInputSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1000).default(''),
  durationMinutes: z.number().int().min(5).max(240).default(45),
  status: z.enum(['open', 'closed']).default('open'),
  dueAt: z.iso.datetime({ offset: true }).nullable().default(null),
  maxAttempts: z.number().int().min(1).max(20).nullable().default(null),
  problemIds: z.array(z.uuid()).max(30).default([]),
  questions: z.array(practiceQuestionSchema).max(60).default([]),
}).refine((value) => value.questions.length > 0 || value.problemIds.length > 0, 'Add at least one question');

export const classroomPracticeSubmitSchema = z.object({
  answers: z.record(z.string(), z.number().int().min(0).max(5)).default({}),
  essayCodes: z.record(z.string(), z.string().max(30_000)).default({}),
});

export const classroomPracticeEssayRunSchema = z.object({
  questionId: z.string().min(1).max(100),
  code: z.string().min(1).max(30_000),
  customInput: z.string().max(10_000).default(''),
});

export const classroomPracticeTeacherGradeSchema = z.object({
  teacherScore: z.number().int().min(0).max(1000).nullable(),
  teacherFeedback: z.string().trim().max(2000).default(''),
});

export type ClassroomInput = z.infer<typeof classroomInputSchema>;
export type ClassroomUpdate = z.infer<typeof classroomUpdateSchema>;
export type Classroom = z.infer<typeof classroomSchema>;
export type ClassroomFileInput = z.infer<typeof classroomFileInputSchema>;
export type ClassroomFileItem = {
  id: string;
  classroomId: string;
  ownerId: string;
  title: string;
  file: ProblemSolution;
  createdAt: string;
  updatedAt: string;
};
export type PracticeMcqQuestion = z.infer<typeof practiceMcqQuestionSchema>;
export type PracticeEssayQuestion = z.infer<typeof practiceEssayQuestionSchema>;
export type PracticeQuestion = z.infer<typeof practiceQuestionSchema>;
export type PracticeQuestionPublic =
  | (Omit<PracticeMcqQuestion, 'correctIndex' | 'explanation'> & { correctIndex?: number; explanation?: string })
  | PracticeEssayQuestion;
export type ClassroomPracticeInput = z.infer<typeof classroomPracticeInputSchema>;
export type ClassroomPracticeProblem = {
  id: string;
  slug: string;
  title: string;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
};
export type ClassroomPracticeSubmissionSnapshot = {
  submissionId?: string;
  submittedAt: string;
  attemptCount?: number;
  score: number;
  maxScore: number;
  correctCount: number;
  totalMcq: number;
  essayPassedCount: number;
  essayTotal: number;
  teacherScore?: number | null;
  teacherFeedback?: string;
  gradedAt?: string | null;
};
export type ClassroomPracticeSet = {
  id: string;
  classroomId: string;
  ownerId: string;
  title: string;
  description: string;
  durationMinutes: number;
  status: 'open' | 'closed';
  dueAt?: string | null;
  maxAttempts?: number | null;
  problemIds: string[];
  problems: ClassroomPracticeProblem[];
  questions: PracticeQuestionPublic[];
  myStatus?: 'not_started' | 'submitted';
  attemptCount?: number;
  lastSubmission?: ClassroomPracticeSubmissionSnapshot | null;
  createdAt: string;
  updatedAt: string;
};
export type ClassroomPracticeMcqResult = {
  questionId: string;
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
  points: number;
};
export type ClassroomPracticeEssayGrade = {
  questionId: string;
  title: string;
  status: 'passed' | 'failed' | 'submitted' | 'error';
  passedCount: number;
  totalCount: number;
  message: string;
};
export type ClassroomPracticeEssayRunResult = {
  questionId: string;
  status: 'executed' | 'error';
  stdout: string;
  error: string | null;
  durationMs: number;
};
export type ClassroomPracticeGradeResult = {
  score: number;
  maxScore: number;
  correctCount: number;
  totalMcq: number;
  essayPassedCount: number;
  essayTotal: number;
  submittedAt: string;
  results: ClassroomPracticeMcqResult[];
  essayResults: ClassroomPracticeEssayGrade[];
};
export type PracticeSubmissionReview = {
  submissionId: string;
  practiceSetId: string;
  submittedAt: string;
  attemptNumber: number;
  score: number;
  maxScore: number;
  correctCount: number;
  totalMcq: number;
  essayPassedCount: number;
  essayTotal: number;
  teacherScore: number | null;
  teacherFeedback: string;
  gradedAt: string | null;
  mcqAnswers: Record<string, number>;
  essayCodes: Record<string, string>;
  results: ClassroomPracticeMcqResult[];
  essayResults: ClassroomPracticeEssayGrade[];
};
export type ClassroomStudentPracticeSubmission = PracticeSubmissionReview & {
  userId: string;
  email: string;
};
export type ClassroomStudentProblemStatus = {
  problemId: string;
  status: 'not_started' | 'attempted' | 'passed';
  passedCount: number;
  totalCount: number;
  score: number;
  maxScore: number;
  submittedAt: string | null;
  latestCode: string | null;
};
export type ClassroomResultsOverview = {
  students: Array<{
    userId: string;
    email: string;
    joinedAt: string | null;
    problemStats: { passed: number; attempted: number; total: number };
    practiceStats: { submitted: number; total: number };
    problemStatuses: Record<string, ClassroomStudentProblemStatus>;
    practiceStatuses: Record<string, ClassroomPracticeSubmissionSnapshot>;
  }>;
  problems: ClassroomPracticeProblem[];
  practiceSets: Array<{
    id: string;
    title: string;
    durationMinutes: number;
    status: 'open' | 'closed';
    dueAt: string | null;
    questionCount: number;
  }>;
};
