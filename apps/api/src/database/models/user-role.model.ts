import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';

export class UserRoleModel extends Model<InferAttributes<UserRoleModel>, InferCreationAttributes<UserRoleModel>> {
  declare userId: string;
  declare role: 'teacher';
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initUserRoleModel(sequelize: Sequelize): void {
  UserRoleModel.init({
    userId: { type: DataTypes.UUID, primaryKey: true, allowNull: false, field: 'user_id' },
    role: { type: DataTypes.STRING(32), primaryKey: true, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'user_roles', underscored: true });
}
