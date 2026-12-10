import { z } from 'zod';

export const ALGORITHM_MAX_HTML_BYTES = 2 * 1024 * 1024;

export const algorithmInputSchema = z.object({
  title: z.string().trim().min(2).max(160),
  topic: z.string().trim().max(80).default(''),
  description: z.string().trim().max(1000).default(''),
  fileName: z.string().trim().min(1).max(160).regex(/\.html?$/i, 'Only .html or .htm files are allowed'),
  htmlContent: z.string().refine((value) => value.trim().length > 0, 'HTML content is required').refine(
    (value) => new TextEncoder().encode(value).byteLength <= ALGORITHM_MAX_HTML_BYTES,
    'HTML file exceeds 2 MB',
  ),
});

export const algorithmListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  topic: z.string().trim().max(80).optional(),
});

export type AlgorithmInput = z.infer<typeof algorithmInputSchema>;
export type AlgorithmListQuery = z.infer<typeof algorithmListQuerySchema>;

export type AlgorithmSummary = {
  id: string;
  ownerId: string;
  title: string;
  topic: string;
  description: string;
  fileName: string;
  createdAt: string;
  updatedAt: string;
};

export type AlgorithmDetail = AlgorithmSummary & {
  htmlContent: string;
};
