import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ConnectionError, UniqueConstraintError } from 'sequelize';
import { ZodError } from 'zod';
import { ERROR_CODES } from '@starter/shared';
import { AppError } from '../errors/app-error.js';
import { logger } from '../../infrastructure/logging/logger.js';

export const notFound: RequestHandler = (_request, _response, next) => {
  next(new AppError(404, ERROR_CODES.NOT_FOUND, 'Resource not found'));
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  const mapped = error instanceof AppError ? error
    : error instanceof ZodError ? new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid request', error.issues)
    : error instanceof SyntaxError && 'status' in error && error.status === 400 ? new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Malformed JSON')
    : error instanceof UniqueConstraintError ? new AppError(409, ERROR_CODES.CONFLICT, 'Resource already exists')
    : error instanceof ConnectionError ? new AppError(503, ERROR_CODES.DATABASE_UNAVAILABLE, 'Database is unavailable')
    : new AppError(500, ERROR_CODES.INTERNAL_ERROR, 'Internal server error');
  if (mapped.status >= 500) logger.error({ err: error, requestId: response.locals.requestId }, 'request failed');
  response.status(mapped.status).json({
    success: false,
    error: { code: mapped.code, message: mapped.message, ...(mapped.details ? { details: mapped.details } : {}) },
    requestId: response.locals.requestId,
  });
};
