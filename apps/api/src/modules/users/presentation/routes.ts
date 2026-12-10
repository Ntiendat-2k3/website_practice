import { Router } from 'express';
import { requireRole } from '../../../infrastructure/auth/middleware.js';
import { ListUsers } from '../application/list-users.js';
import { SequelizeUserRepository } from '../infrastructure/sequelize-user-repository.js';
import { SequelizeRoleRepository } from '../infrastructure/sequelize-role-repository.js';
import { SetTeacherRole } from '../application/set-teacher-role.js';
import { GetLearningProgress, computeLearningProgress } from '../application/get-learning-progress.js';
import { SequelizeLearningProgressRepository } from '../infrastructure/sequelize-learning-progress-repository.js';
import { validateBody } from '../../../common/middleware/validate.js';
import { z } from 'zod';
import type { Sequelize } from 'sequelize';
import type { AuthUser } from '../../../infrastructure/auth/middleware.js';

export function userRoutes(database?: Sequelize): Router {
  const router = Router();
  const listUsers = new ListUsers(new SequelizeUserRepository());
  const learningProgress = new GetLearningProgress(new SequelizeLearningProgressRepository());
  router.get('/', requireRole('admin'), async (_request, response) => {
    response.json({ success: true, data: await listUsers.execute() });
  });
  router.get('/me/learning-progress', async (_request, response) => {
    if (!database) {
      response.json({ success: true, data: computeLearningProgress({ problemSubmissions: [], practiceSubmissions: [] }) });
      return;
    }
    response.json({ success: true, data: await learningProgress.execute((response.locals.user as AuthUser).id) });
  });
  if (database) {
    const setTeacher = new SetTeacherRole(new SequelizeRoleRepository(database));
    router.put('/:id/teacher-role', requireRole('admin'), validateBody(z.object({ enabled: z.boolean() })), async (request, response) => {
      await setTeacher.execute((response.locals.user as AuthUser).id, z.uuid().parse(request.params.id), request.body.enabled);
      response.json({ success: true, data: { enabled: request.body.enabled } });
    });
  }
  return router;
}
