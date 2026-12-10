import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';

export class ClassroomModel extends Model<InferAttributes<ClassroomModel>, InferCreationAttributes<ClassroomModel>> {
  declare id: CreationOptional<string>;
  declare ownerId: string;
  declare name: string;
  declare classCode: string;
  declare schoolYear: string;
  declare description: CreationOptional<string | null>;
  declare joinCodeHash: string;
  declare joinPolicy: CreationOptional<'open' | 'approval'>;
  declare status: CreationOptional<'active' | 'archived'>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initClassroomModel(sequelize: Sequelize): void {
  ClassroomModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    ownerId: { type: DataTypes.UUID, allowNull: false, field: 'owner_id' },
    name: { type: DataTypes.STRING(160), allowNull: false },
    classCode: { type: DataTypes.STRING(32), allowNull: false, field: 'class_code' },
    schoolYear: { type: DataTypes.STRING(20), allowNull: false, field: 'school_year' },
    description: { type: DataTypes.TEXT, allowNull: true },
    joinCodeHash: { type: DataTypes.STRING(64), allowNull: false, field: 'join_code_hash' },
    joinPolicy: { type: DataTypes.ENUM('open', 'approval'), allowNull: false, defaultValue: 'open', field: 'join_policy' },
    status: { type: DataTypes.ENUM('active', 'archived'), allowNull: false, defaultValue: 'active' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'classrooms', underscored: true });
}
