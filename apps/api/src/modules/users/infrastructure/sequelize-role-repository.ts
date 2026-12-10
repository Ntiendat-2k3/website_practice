import type { Sequelize } from 'sequelize';
import { ProfileModel } from '../../../database/models/profile.model.js';
import { UserRoleModel } from '../../../database/models/user-role.model.js';
import { AuditLogModel } from '../../../database/models/audit-log.model.js';
import type { RoleRepository } from '../domain/role-repository.js';

export class SequelizeRoleRepository implements RoleRepository {
  constructor(private readonly database: Sequelize) {}

  async setTeacher(actorId: string, userId: string, enabled: boolean): Promise<boolean> {
    return this.database.transaction(async (transaction) => {
      const profile = await ProfileModel.findByPk(userId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!profile) return false;
      const existing = await UserRoleModel.findOne({ where: { userId, role: 'teacher' }, transaction });
      if (enabled && !existing) await UserRoleModel.create({ userId, role: 'teacher' }, { transaction });
      if (!enabled && existing) await existing.destroy({ transaction });
      if (Boolean(existing) !== enabled) await AuditLogModel.create({
        actorId, action: enabled ? 'user.teacher.grant' : 'user.teacher.revoke',
        resourceType: 'profile', resourceId: userId,
        beforeJson: { teacher: Boolean(existing) }, afterJson: { teacher: enabled },
      }, { transaction });
      return true;
    });
  }
}
