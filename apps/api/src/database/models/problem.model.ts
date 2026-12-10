import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';
import type { ProblemDraft } from '@starter/shared';

export class ProblemModel extends Model<InferAttributes<ProblemModel>, InferCreationAttributes<ProblemModel>> {
  declare id: CreationOptional<string>;
  declare ownerId: string;
  declare slug: string;
  declare title: string;
  declare difficulty: ProblemDraft['difficulty'];
  declare topic: string;
  declare tags: string[];
  declare visibility: ProblemDraft['visibility'];
  declare classroomId: string | null;
  declare status: CreationOptional<'draft' | 'published' | 'archived'>;
  declare currentVersion: CreationOptional<number>;
  declare publishedVersion: CreationOptional<number | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export class ProblemRevisionModel extends Model<InferAttributes<ProblemRevisionModel>, InferCreationAttributes<ProblemRevisionModel>> {
  declare id: CreationOptional<string>;
  declare problemId: string;
  declare version: number;
  declare snapshot: ProblemDraft;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initProblemModels(sequelize: Sequelize): void {
  ProblemModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    ownerId: { type: DataTypes.UUID, allowNull: false, field: 'owner_id' },
    slug: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(160), allowNull: false },
    difficulty: { type: DataTypes.STRING(10), allowNull: false },
    topic: { type: DataTypes.STRING(80), allowNull: false },
    tags: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    visibility: { type: DataTypes.STRING(12), allowNull: false },
    classroomId: { type: DataTypes.UUID, allowNull: true, field: 'classroom_id' },
    status: { type: DataTypes.STRING(12), allowNull: false, defaultValue: 'draft' },
    currentVersion: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1, field: 'current_version' },
    publishedVersion: { type: DataTypes.INTEGER, allowNull: true, field: 'published_version' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'problems', underscored: true });
  ProblemRevisionModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    problemId: { type: DataTypes.UUID, allowNull: false, field: 'problem_id' },
    version: { type: DataTypes.INTEGER, allowNull: false },
    snapshot: { type: DataTypes.JSONB, allowNull: false },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'problem_revisions', underscored: true });
}
