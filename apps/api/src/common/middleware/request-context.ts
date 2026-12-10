import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';
import { logger } from '../../infrastructure/logging/logger.js';

export const requestContext: RequestHandler = (request, response, next) => {
  const requestId = randomUUID();
  response.locals.requestId = requestId;
  response.setHeader('x-request-id', requestId);
  const started = Date.now();
  response.on('finish', () => {
    logger.info({ requestId, method: request.method, path: request.path, status: response.statusCode, durationMs: Date.now() - started }, 'request');
  });
  next();
};
