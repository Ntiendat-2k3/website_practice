import { describe, expect, it, vi } from 'vitest';
import supertest from 'supertest';
import type { AlgorithmDetail, AlgorithmInput } from '@starter/shared';
import { AlgorithmService } from '../src/modules/algorithms/application/algorithm-service.js';
import type { AlgorithmRepository } from '../src/modules/algorithms/domain/algorithm-repository.js';
import type { AuthUser } from '../src/infrastructure/auth/middleware.js';
import { createApp } from '../src/app/app.js';

const admin: AuthUser = { id: '00000000-0000-4000-8000-000000000001', email: 'admin@example.test', role: 'admin', roles: ['student', 'admin'] };
const teacher: AuthUser = { id: '00000000-0000-4000-8000-000000000002', email: 'teacher@example.test', role: 'member', roles: ['student', 'teacher'] };
const student: AuthUser = { id: '00000000-0000-4000-8000-000000000003', email: 'student@example.test', role: 'member', roles: ['student'] };

const input: AlgorithmInput = {
  title: 'Bubble Sort',
  topic: 'Sắp xếp',
  description: 'Hoán đổi hai phần tử liền kề.',
  fileName: 'bubble-sort.html',
  htmlContent: '<h1>Bubble Sort</h1><script>console.log(1)</script>',
};

const detail: AlgorithmDetail = {
  id: '00000000-0000-4000-8000-000000000010',
  ownerId: admin.id,
  ...input,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

function repository(): AlgorithmRepository {
  return {
    list: vi.fn(async () => [{
      id: detail.id,
      ownerId: detail.ownerId,
      title: detail.title,
      topic: detail.topic,
      description: detail.description,
      fileName: detail.fileName,
      createdAt: detail.createdAt,
      updatedAt: detail.updatedAt,
    }]),
    find: vi.fn(async (id) => (id === detail.id ? detail : null)),
    create: vi.fn(async () => detail),
    update: vi.fn(async (id) => (id === detail.id ? detail : null)),
    delete: vi.fn(async (id) => id === detail.id),
  };
}

describe('algorithm visualization authorization and validation', () => {
  it('allows students and teachers to list, search, and view algorithm simulations', async () => {
    const repo = repository();
    const app = createApp({
      auth: (_request, response, next) => { response.locals.user = student; next(); },
      algorithms: new AlgorithmService(repo),
    });

    const listRes = await supertest(app).get('/api/v1/algorithms?search=Bubble');
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);
    expect(repo.list).toHaveBeenCalledWith({ search: 'Bubble' });

    const detailRes = await supertest(app).get(`/api/v1/algorithms/${detail.id}`);
    expect(detailRes.status).toBe(200);
    expect(detailRes.body.data.htmlContent).toContain('Bubble Sort');
  });

  it('restricts create, update, and delete strictly to admins', async () => {
    const repo = repository();
    const asUser = (user: AuthUser) => createApp({
      auth: (_request, response, next) => { response.locals.user = user; next(); },
      algorithms: new AlgorithmService(repo),
    });

    for (const nonAdmin of [student, teacher]) {
      const app = asUser(nonAdmin);
      expect((await supertest(app).post('/api/v1/algorithms').send(input)).status).toBe(403);
      expect((await supertest(app).put(`/api/v1/algorithms/${detail.id}`).send(input)).status).toBe(403);
      expect((await supertest(app).delete(`/api/v1/algorithms/${detail.id}`)).status).toBe(403);
    }

    const adminApp = asUser(admin);
    expect((await supertest(adminApp).post('/api/v1/algorithms').send(input)).status).toBe(201);
    expect((await supertest(adminApp).put(`/api/v1/algorithms/${detail.id}`).send(input)).status).toBe(200);
    expect((await supertest(adminApp).delete(`/api/v1/algorithms/${detail.id}`)).status).toBe(204);
    expect((await supertest(adminApp).post('/api/v1/algorithms').send({ ...input, fileName: 'bad.txt' })).status).toBe(400);
    expect((await supertest(adminApp).get('/api/v1/algorithms/00000000-0000-4000-8000-000000000099')).status).toBe(404);
  });
});
