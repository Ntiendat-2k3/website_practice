import { Router } from 'express';
import { z } from 'zod';
import {
  classroomFileInputSchema,
  classroomInputSchema,
  classroomJoinSchema,
  classroomPracticeEssayRunSchema,
  classroomPracticeInputSchema,
  classroomPracticeSubmitSchema,
  classroomPracticeTeacherGradeSchema,
  classroomUpdateSchema,
} from '@starter/shared';
import { validateBody } from '../../../common/middleware/validate.js';
import { sendBinaryFile } from '../../../common/http/send-binary-file.js';
import { requireRole, type AuthUser } from '../../../infrastructure/auth/middleware.js';
import { downloadStorageObject } from '../../../infrastructure/storage/storage.js';
import type { ClassroomService } from '../application/classroom-service.js';

const id = z.uuid();

export function classroomRoutes(
  service: ClassroomService,
  downloadFile: (path: string) => Promise<Buffer> = downloadStorageObject,
): Router {
  const router = Router();
  router.get('/', async (_request, response) => response.json({ success: true, data: await service.list(response.locals.user as AuthUser) }));
  router.post('/', requireRole('teacher', 'admin'), validateBody(classroomInputSchema), async (request, response) => {
    response.status(201).json({ success: true, data: await service.create(response.locals.user as AuthUser, request.body) });
  });
  router.post('/join', requireRole('student'), validateBody(classroomJoinSchema), async (request, response) => {
    response.json({ success: true, data: await service.join(response.locals.user as AuthUser, request.body.joinCode) });
  });
  router.get('/:id', async (request, response) => response.json({ success: true, data: await service.find(response.locals.user as AuthUser, id.parse(request.params.id)) }));
  router.patch('/:id', requireRole('teacher', 'admin'), validateBody(classroomUpdateSchema), async (request, response) => {
    response.json({ success: true, data: await service.update(response.locals.user as AuthUser, id.parse(request.params.id), request.body) });
  });
  router.post('/:id/rotate-code', requireRole('teacher', 'admin'), async (request, response) => {
    response.json({ success: true, data: await service.rotateCode(response.locals.user as AuthUser, id.parse(request.params.id)) });
  });
  router.get('/:id/members', requireRole('teacher', 'admin'), async (request, response) => {
    response.json({ success: true, data: await service.members(response.locals.user as AuthUser, id.parse(request.params.id)) });
  });
  router.patch('/:id/members/:memberId', requireRole('teacher', 'admin'), validateBody(z.object({ status: z.enum(['active', 'rejected', 'removed']), reason: z.string().trim().max(500).nullable().optional() }).refine((value) => value.status !== 'removed' || Boolean(value.reason), 'A reason is required when removing a member')), async (request, response) => {
    await service.changeMember(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.memberId), request.body.status, request.body.reason ?? null);
    response.json({ success: true, data: { status: request.body.status } });
  });

  router.get('/:id/files', async (request, response) => {
    response.json({ success: true, data: await service.listFiles(response.locals.user as AuthUser, id.parse(request.params.id)) });
  });
  router.post('/:id/files', requireRole('teacher', 'admin'), validateBody(classroomFileInputSchema), async (request, response) => {
    response.status(201).json({ success: true, data: await service.createFile(response.locals.user as AuthUser, id.parse(request.params.id), request.body) });
  });
  router.get('/:id/files/:fileId/download', async (request, response) => {
    const file = await service.downloadFileMeta(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.fileId));
    const content = await downloadFile(file.storagePath);
    sendBinaryFile(response, file.fileName, file.mimeType, content);
  });
  router.delete('/:id/files/:fileId', requireRole('teacher', 'admin'), async (request, response) => {
    await service.deleteFile(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.fileId));
    response.status(204).send();
  });

  router.get('/:id/practice-sets', async (request, response) => {
    response.json({ success: true, data: await service.listPracticeSets(response.locals.user as AuthUser, id.parse(request.params.id)) });
  });
  router.post('/:id/practice-sets', requireRole('teacher', 'admin'), validateBody(classroomPracticeInputSchema), async (request, response) => {
    response.status(201).json({ success: true, data: await service.createPracticeSet(response.locals.user as AuthUser, id.parse(request.params.id), request.body) });
  });
  router.patch('/:id/practice-sets/:setId', requireRole('teacher', 'admin'), validateBody(classroomPracticeInputSchema), async (request, response) => {
    response.json({ success: true, data: await service.updatePracticeSet(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.setId), request.body) });
  });
  router.post('/:id/practice-sets/:setId/run-essay', validateBody(classroomPracticeEssayRunSchema), async (request, response) => {
    response.json({
      success: true,
      data: await service.runPracticeEssay(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.setId), request.body),
    });
  });
  router.post('/:id/practice-sets/:setId/submit', validateBody(classroomPracticeSubmitSchema), async (request, response) => {
    response.json({
      success: true,
      data: await service.submitPracticeSet(
        response.locals.user as AuthUser,
        id.parse(request.params.id),
        id.parse(request.params.setId),
        request.body.answers,
        request.body.essayCodes,
      ),
    });
  });
  router.get('/:id/results', requireRole('teacher', 'admin'), async (request, response) => {
    response.json({ success: true, data: await service.resultsOverview(response.locals.user as AuthUser, id.parse(request.params.id)) });
  });
  router.get('/:id/practice-sets/:setId/my-submission', async (request, response) => {
    response.json({
      success: true,
      data: await service.myPracticeSubmission(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.setId)),
    });
  });
  router.get('/:id/practice-sets/:setId/submissions', requireRole('teacher', 'admin'), async (request, response) => {
    response.json({
      success: true,
      data: await service.practiceSetSubmissions(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.setId)),
    });
  });
  router.patch('/:id/practice-sets/:setId/submissions/:submissionId', requireRole('teacher', 'admin'), validateBody(classroomPracticeTeacherGradeSchema), async (request, response) => {
    response.json({
      success: true,
      data: await service.gradePracticeSubmission(
        response.locals.user as AuthUser,
        id.parse(request.params.id),
        id.parse(request.params.setId),
        id.parse(request.params.submissionId),
        request.body.teacherScore,
        request.body.teacherFeedback,
      ),
    });
  });
  router.delete('/:id/practice-sets/:setId', requireRole('teacher', 'admin'), async (request, response) => {
    await service.deletePracticeSet(response.locals.user as AuthUser, id.parse(request.params.id), id.parse(request.params.setId));
    response.status(204).send();
  });

  return router;
}
