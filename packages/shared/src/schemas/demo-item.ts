import { z } from 'zod';
import { paginationSchema } from '../contracts/api.js';

export const demoItemInputSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(2000).nullable().optional(),
  status: z.enum(['active', 'archived']).default('active'),
});

export const demoItemUpdateSchema = demoItemInputSchema.partial().refine(
  (value: Record<string, unknown>) => Object.keys(value).length > 0,
  'Provide at least one field',
);

export const demoItemQuerySchema = paginationSchema.extend({
  search: z.string().trim().max(160).optional(),
  status: z.enum(['active', 'archived']).optional(),
  sortBy: z.enum(['createdAt', 'title']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const demoItemSchema = demoItemInputSchema.extend({
  id: z.uuid(),
  ownerId: z.uuid(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});

export type DemoItemInput = z.infer<typeof demoItemInputSchema>;
export type DemoItemUpdate = z.infer<typeof demoItemUpdateSchema>;
export type DemoItemQuery = z.infer<typeof demoItemQuerySchema>;
export type DemoItem = z.infer<typeof demoItemSchema>;
