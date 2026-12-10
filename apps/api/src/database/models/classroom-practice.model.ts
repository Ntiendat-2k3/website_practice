import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';
import type { PracticeQuestion } from '@starter/shared';

export class ClassroomPracticeModel extends Model<InferAttributes<ClassroomPracticeModel>, InferCreationAttributes<ClassroomPracticeModel>> {
  declare id: CreationOptional<string>;
  declare classroomId: string;
  declare ownerId: string;
  declare title: string;
  declare description: CreationOptional<string>;
  declare durationMinutes: CreationOptional<number>;
  declare status: CreationOptional<'open' | 'closed'>;
  declare dueAt: CreationOptional<Date | null>;
  declare maxAttempts: CreationOptional<number | null>;
  declare problemIds: string[];
  declare questions: PracticeQuestion[];
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initClassroomPracticeModel(sequelize: Sequelize): void {
  ClassroomPracticeModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    classroomId: { type: DataTypes.UUID, allowNull: false, field: 'classroom_id' },
    ownerId: { type: DataTypes.UUID, allowNull: false, field: 'owner_id' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    durationMinutes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 45, field: 'duration_minutes' },
    status: { type: DataTypes.STRING(16), allowNull: false, defaultValue: 'open' },
    dueAt: { type: DataTypes.DATE, allowNull: true, field: 'due_at' },
    maxAttempts: { type: DataTypes.INTEGER, allowNull: true, field: 'max_attempts' },
    problemIds: { type: DataTypes.JSONB, allowNull: false, defaultValue: [], field: 'problem_ids' },
    questions: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'classroom_practice_sets', underscored: true });
}
