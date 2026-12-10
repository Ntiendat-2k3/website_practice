import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';

export class ClassMemberModel extends Model<InferAttributes<ClassMemberModel>, InferCreationAttributes<ClassMemberModel>> {
  declare classroomId: string;
  declare userId: string;
  declare status: 'pending' | 'active' | 'rejected' | 'removed';
  declare removedReason: CreationOptional<string | null>;
  declare joinedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initClassMemberModel(sequelize: Sequelize): void {
  ClassMemberModel.init({
    classroomId: { type: DataTypes.UUID, primaryKey: true, allowNull: false, field: 'classroom_id' },
    userId: { type: DataTypes.UUID, primaryKey: true, allowNull: false, field: 'user_id' },
    status: { type: DataTypes.ENUM('pending', 'active', 'rejected', 'removed'), allowNull: false },
    removedReason: { type: DataTypes.STRING(500), allowNull: true, field: 'removed_reason' },
    joinedAt: { type: DataTypes.DATE, allowNull: true, field: 'joined_at' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'class_members', underscored: true });
}
