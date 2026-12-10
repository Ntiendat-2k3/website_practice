import { Router } from 'express';
import { z } from 'zod';
import { demoItemInputSchema, demoItemQuerySchema, demoItemUpdateSchema } from '@starter/shared';
import { validateBody } from '../../../common/middleware/validate.js';
import type { AuthUser } from '../../../infrastructure/auth/middleware.js';
import type { DemoItemService } from '../application/demo-item-service.js';

const idSchema = z.uuid();

export function demoItemRoutes(service: DemoItemService): Router {
  const router = Router();
  router.get('/', async (request, response) => {
    const query = demoItemQuerySchema.parse(request.query);
    const result = await service.list((response.locals.user as AuthUser).id, query);
    response.json({ success: true, data: result.items, meta: result.meta });
  });
  router.post('/', validateBody(demoItemInputSchema), async (request, response) => {
    const item = await service.create((response.locals.user as AuthUser).id, request.body);
    response.status(201).json({ success: true, data: item });
  });
  router.get('/:id', async (request, response) => {
    const item = await service.find((response.locals.user as AuthUser).id, idSchema.parse(request.params.id));
    response.json({ success: true, data: item });
  });
  router.patch('/:id', validateBody(demoItemUpdateSchema), async (request, response) => {
    const item = await service.update((response.locals.user as AuthUser).id, idSchema.parse(request.params.id), request.body);
    response.json({ success: true, data: item });
  });
  router.delete('/:id', async (request, response) => {
    await service.delete((response.locals.user as AuthUser).id, idSchema.parse(request.params.id));
    response.status(204).send();
  });
  return router;
}
