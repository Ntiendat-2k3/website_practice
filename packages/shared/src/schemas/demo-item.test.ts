import { describe, expect, it } from 'vitest';
import { demoItemInputSchema, demoItemQuerySchema } from './demo-item.js';

describe('demo item contracts', () => {
  it('rejects empty titles', () => expect(demoItemInputSchema.safeParse({ title: '' }).success).toBe(false));
  it('bounds pagination', () => expect(demoItemQuerySchema.safeParse({ page: '1', pageSize: '1000' }).success).toBe(false));
  it('normalizes list defaults', () => expect(demoItemQuerySchema.parse({})).toMatchObject({ page: 1, pageSize: 10, sortBy: 'createdAt', sortOrder: 'desc' }));
});
