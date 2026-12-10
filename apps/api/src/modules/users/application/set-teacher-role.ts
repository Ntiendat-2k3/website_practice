import { AppError } from '../../../common/errors/app-error.js';
import { ERROR_CODES } from '@starter/shared';
import type { RoleRepository } from '../domain/role-repository.js';

export class SetTeacherRole {
  constructor(private readonly repository: RoleRepository) {}

  async execute(actorId: string, userId: string, enabled: boolean): Promise<void> {
    const found = await this.repository.setTeacher(actorId, userId, enabled);
    if (!found) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'User not found');
  }
}
