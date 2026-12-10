import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';
import type { ProblemSolution } from '@starter/shared';

export class ClassroomFileModel extends Model<InferAttributes<ClassroomFileModel>, InferCreationAttributes<ClassroomFileModel>> {
  declare id: CreationOptional<string>;
  declare classroomId: string;
  declare ownerId: string;
  declare title: string;
  declare format: ProblemSolution['format'];
  declare fileName: string;
  declare mimeType: string | null;
  declare sizeBytes: number | null;
  declare contentMd: string | null;
  declare storagePath: string | null;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initClassroomFileModel(sequelize: Sequelize): void {
  ClassroomFileModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    classroomId: { type: DataTypes.UUID, allowNull: false, field: 'classroom_id' },
    ownerId: { type: DataTypes.UUID, allowNull: false, field: 'owner_id' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    format: { type: DataTypes.STRING(16), allowNull: false },
    fileName: { type: DataTypes.STRING(160), allowNull: false, field: 'file_name' },
    mimeType: { type: DataTypes.STRING(120), allowNull: true, field: 'mime_type' },
    sizeBytes: { type: DataTypes.INTEGER, allowNull: true, field: 'size_bytes' },
    contentMd: { type: DataTypes.TEXT, allowNull: true, field: 'content_md' },
    storagePath: { type: DataTypes.STRING(320), allowNull: true, field: 'storage_path' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'classroom_files', underscored: true });
}
