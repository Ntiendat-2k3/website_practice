import { Router } from 'express';
import { z } from 'zod';
import { algorithmInputSchema, algorithmListQuerySchema } from '@starter/shared';
import { validateBody } from '../../../common/middleware/validate.js';
import { requireRole, type AuthUser } from '../../../infrastructure/auth/middleware.js';
import type { AlgorithmService } from '../application/algorithm-service.js';

const id = z.uuid();

export function algorithmRoutes(service: AlgorithmService): Router {
  const router = Router();
  router.get('/', async (request, response) => {
    const query = algorithmListQuerySchema.parse(request.query);
    response.json({ success: true, data: await service.list(query) });
  });
  router.get('/:id', async (request, response) => {
    response.json({ success: true, data: await service.detail(id.parse(request.params.id)) });
  });
  router.post('/', requireRole('admin'), validateBody(algorithmInputSchema), async (request, response) => {
    response.status(201).json({ success: true, data: await service.create(response.locals.user as AuthUser, request.body) });
  });
  router.put('/:id', requireRole('admin'), validateBody(algorithmInputSchema), async (request, response) => {
    response.json({ success: true, data: await service.update(id.parse(request.params.id), request.body) });
  });
  router.delete('/:id', requireRole('admin'), async (request, response) => {
    await service.remove(id.parse(request.params.id));
    response.status(204).send();
  });
  return router;
}
