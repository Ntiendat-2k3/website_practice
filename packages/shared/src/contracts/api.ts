import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export type Pagination = z.infer<typeof paginationSchema>;
export type PageMeta = { page: number; pageSize: number; total: number; totalPages: number };
export type ApiSuccess<T> = { success: true; data: T; meta?: PageMeta };
export type ApiFailure = {
  success: false;
  error: { code: string; message: string; details?: unknown };
  requestId: string;
};
