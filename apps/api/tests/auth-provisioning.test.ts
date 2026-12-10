import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import type { Sequelize } from 'sequelize';
import { ProfileModel } from '../src/database/models/profile.model.js';
import { UserRoleModel } from '../src/database/models/user-role.model.js';
import { requireAuth } from '../src/infrastructure/auth/middleware.js';

vi.mock('../src/infrastructure/auth/verify-token.js', () => ({
  verifyAccessToken: vi.fn().mockResolvedValue({ id: '00000000-0000-4000-8000-000000000001', email: 'admin@users.example.com' }),
}));

describe('tài khoản do quản trị viên cấp', () => {
  afterEach(() => vi.restoreAllMocks());

  const request = { header: () => 'Bearer valid-token' } as unknown as Request;
  const database = {} as Sequelize;

  it('từ chối người dùng Supabase chưa có profile được cấp', async () => {
    vi.spyOn(ProfileModel, 'findByPk').mockResolvedValue(null);
    const next = vi.fn() as NextFunction;
    await requireAuth(database)(request, { locals: {} } as Response, next);
    expect(next).toHaveBeenCalledWith(expect.objectContaining({ status: 403, code: 'FORBIDDEN' }));
  });

  it('đọc quyền quản trị từ profile đã được cấp', async () => {
    vi.spyOn(ProfileModel, 'findByPk').mockResolvedValue({
      id: '00000000-0000-4000-8000-000000000001', email: 'admin@users.example.com', role: 'admin',
    } as ProfileModel);
    vi.spyOn(UserRoleModel, 'count').mockResolvedValue(0);
    const response = { locals: {} } as Response;
    const next = vi.fn() as NextFunction;
    await requireAuth(database)(request, response, next);
    expect(response.locals.user).toMatchObject({ role: 'admin', roles: ['admin'] });
    expect(next).toHaveBeenCalledWith();
  });
});
