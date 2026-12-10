import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';
import type { ProblemRunResult, ProblemSubmissionStatus } from '@starter/shared';

/** Bản ghi lưu lịch sử nộp bài của học sinh trong Kho bài tập. */
export class ProblemSubmissionModel extends Model<InferAttributes<ProblemSubmissionModel>, InferCreationAttributes<ProblemSubmissionModel>> {
  declare id: CreationOptional<string>;
  declare problemId: string;
  declare userId: string;
  declare code: string;
  declare status: ProblemSubmissionStatus;
  declare passedCount: number;
  declare totalCount: number;
  declare score: number;
  declare maxScore: number;
  declare durationMs: number;
  declare result: ProblemRunResult;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

/** Khởi tạo ánh xạ Sequelize cho bảng `problem_submissions`. */
export function initProblemSubmissionModel(sequelize: Sequelize): void {
  ProblemSubmissionModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    problemId: { type: DataTypes.UUID, allowNull: false, field: 'problem_id' },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    code: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false },
    passedCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'passed_count' },
    totalCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'total_count' },
    score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    maxScore: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'max_score' },
    durationMs: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'duration_ms' },
    result: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'problem_submissions', underscored: true });
}
