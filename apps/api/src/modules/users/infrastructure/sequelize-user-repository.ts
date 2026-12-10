import { ProfileModel } from '../../../database/models/profile.model.js';
import { UserRoleModel } from '../../../database/models/user-role.model.js';
import { Op } from 'sequelize';
import type { UserRepository } from '../domain/user-repository.js';

export class SequelizeUserRepository implements UserRepository {
  async list() {
    const profiles = await ProfileModel.findAll({ order: [['createdAt', 'DESC']], limit: 100 });
    const teacherRoles = await UserRoleModel.findAll({ where: { userId: { [Op.in]: profiles.map((profile) => profile.id) }, role: 'teacher' } });
    const teachers = new Set(teacherRoles.map((role) => role.userId));
    return profiles.map(({ id, email, role }) => ({
      id, email, role,
      roles: [...(role === 'admin' ? ['admin' as const] : ['student' as const]), ...(teachers.has(id) ? ['teacher' as const] : [])],
    }));
  }
}
