import type { RequestHandler } from 'express';
import type { Sequelize } from 'sequelize';
import { ERROR_CODES } from '@starter/shared';
import { AppError } from '../../common/errors/app-error.js';
import { ProfileModel } from '../../database/models/profile.model.js';
import { UserRoleModel } from '../../database/models/user-role.model.js';
import { verifyAccessToken } from './verify-token.js';

export type AuthUser = { id: string; email: string; role: 'member' | 'admin'; roles?: ('student' | 'teacher' | 'admin')[] };

/** Chỉ cho phép tài khoản đã được quản trị viên cấp profile; role chỉ đọc từ database. */
export function requireAuth(database: Sequelize | undefined): RequestHandler {
  return async (request, response, next) => {
    const match = /^Bearer (.+)$/i.exec(request.header('authorization') ?? '');
    if (!match?.[1]) return next(new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Authentication required'));
    if (!database) return next(new AppError(503, ERROR_CODES.DATABASE_UNAVAILABLE, 'Database is not configured'));
    const identity = await verifyAccessToken(match[1]);
    const profile = await ProfileModel.findByPk(identity.id);
    if (!profile) return next(new AppError(403, ERROR_CODES.FORBIDDEN, 'Account has not been provisioned'));
    if (profile.email !== identity.email) await profile.update({ email: identity.email });
    const teacher = await UserRoleModel.count({ where: { userId: profile.id, role: 'teacher' } });
    response.locals.user = {
      id: profile.id, email: profile.email, role: profile.role,
      roles: [...(profile.role === 'admin' ? ['admin' as const] : ['student' as const]), ...(teacher ? ['teacher' as const] : [])],
    } satisfies AuthUser;
    next();
  };
}

export function requireRole(...roles: ('student' | 'teacher' | 'admin')[]): RequestHandler {
  return (_request, response, next) => {
    const user = response.locals.user as AuthUser | undefined;
    if (!user || !roles.some((role) => user.roles?.includes(role) || (role === 'student' && user.role === 'member') || (role === 'admin' && user.role === 'admin'))) return next(new AppError(403, ERROR_CODES.FORBIDDEN, 'Insufficient permissions'));
    next();
  };
}
