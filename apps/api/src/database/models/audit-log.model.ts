import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';

export class AuditLogModel extends Model<InferAttributes<AuditLogModel>, InferCreationAttributes<AuditLogModel>> {
  declare id: CreationOptional<string>;
  declare actorId: string;
  declare action: string;
  declare resourceType: string;
  declare resourceId: string;
  declare beforeJson: CreationOptional<Record<string, unknown> | null>;
  declare afterJson: CreationOptional<Record<string, unknown> | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initAuditLogModel(sequelize: Sequelize): void {
  AuditLogModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    actorId: { type: DataTypes.UUID, allowNull: false, field: 'actor_id' },
    action: { type: DataTypes.STRING(80), allowNull: false },
    resourceType: { type: DataTypes.STRING(80), allowNull: false, field: 'resource_type' },
    resourceId: { type: DataTypes.UUID, allowNull: false, field: 'resource_id' },
    beforeJson: { type: DataTypes.JSONB, allowNull: true, field: 'before_json' },
    afterJson: { type: DataTypes.JSONB, allowNull: true, field: 'after_json' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'audit_logs', underscored: true });
}
