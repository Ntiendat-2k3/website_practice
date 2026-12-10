import { describe, expect, it } from 'vitest';
import supertest from 'supertest';
import { createApp } from '../src/app/app.js';
import { DemoItemService } from '../src/modules/demo-items/application/demo-item-service.js';
import type { DemoItemRepository } from '../src/modules/demo-items/domain/demo-item-repository.js';

describe('API boundaries', () => {
  const app = createApp();
  it('serves liveness and request ID', async () => {
    const result = await supertest(app).get('/api/v1/health');
    expect(result.status).toBe(200);
    expect(result.headers['x-request-id']).toBeTruthy();
    expect(result.body).toMatchObject({ success: true, data: { status: 'ok' } });
  });
  it('rejects unauthenticated writes', async () => {
    const result = await supertest(app).post('/api/v1/demo-items').send({ title: 'Test' });
    expect(result.status).toBe(401);
    expect(result.body).toMatchObject({ success: false, error: { code: 'UNAUTHORIZED' } });
  });
  it('returns 400 for malformed JSON', async () => {
    const result = await supertest(app).post('/api/v1/demo-items').set('content-type', 'application/json').send('{');
    expect(result.status).toBe(400);
    expect(result.body.error.code).toBe('VALIDATION_ERROR');
  });
  it('returns validation errors with a non-200 status', async () => {
    const repository: DemoItemRepository = {
      list: async () => ({ items: [], meta: { page: 1, pageSize: 10, total: 0, totalPages: 0 } }),
      create: async () => { throw new Error('should not reach service'); },
      find: async () => null,
      update: async () => null,
      delete: async () => false,
    };
    const testApp = createApp({ auth: (_req, res, next) => { res.locals.user = { id: '00000000-0000-4000-8000-000000000001', email: 'test@example.com', role: 'member' }; next(); }, items: new DemoItemService(repository) });
    const result = await supertest(testApp).post('/api/v1/demo-items').send({ title: '' });
    expect(result.status).toBe(400);
    expect(result.body).toMatchObject({ success: false, error: { code: 'VALIDATION_ERROR' } });
  });
  it('enforces admin role in the API', async () => {
    const testApp = createApp({ auth: (_req, res, next) => { res.locals.user = { id: '00000000-0000-4000-8000-000000000001', email: 'test@example.com', role: 'member' }; next(); } });
    const result = await supertest(testApp).get('/api/v1/users');
    expect(result.status).toBe(403);
    expect(result.body.error.code).toBe('FORBIDDEN');
  });
});
