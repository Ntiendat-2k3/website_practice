import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';
import type { ClassroomPracticeGradeResult } from '@starter/shared';

/** Bản ghi lưu lịch sử nộp đề luyện tập của từng học sinh trong lớp. */
export class PracticeSubmissionModel extends Model<InferAttributes<PracticeSubmissionModel>, InferCreationAttributes<PracticeSubmissionModel>> {
  declare id: CreationOptional<string>;
  declare practiceSetId: string;
  declare classroomId: string;
  declare userId: string;
  declare mcqAnswers: Record<string, number>;
  declare essayCodes: Record<string, string>;
  declare score: number;
  declare maxScore: number;
  declare correctCount: number;
  declare totalMcq: number;
  declare essayPassedCount: number;
  declare essayTotal: number;
  declare status: CreationOptional<'submitted'>;
  declare result: ClassroomPracticeGradeResult;
  declare teacherScore: CreationOptional<number | null>;
  declare teacherFeedback: CreationOptional<string>;
  declare gradedAt: CreationOptional<Date | null>;
  declare gradedBy: CreationOptional<string | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

/** Khởi tạo ánh xạ Sequelize cho bảng `practice_submissions`. */
export function initPracticeSubmissionModel(sequelize: Sequelize): void {
  PracticeSubmissionModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    practiceSetId: { type: DataTypes.UUID, allowNull: false, field: 'practice_set_id' },
    classroomId: { type: DataTypes.UUID, allowNull: false, field: 'classroom_id' },
    userId: { type: DataTypes.UUID, allowNull: false, field: 'user_id' },
    mcqAnswers: { type: DataTypes.JSONB, allowNull: false, defaultValue: {}, field: 'mcq_answers' },
    essayCodes: { type: DataTypes.JSONB, allowNull: false, defaultValue: {}, field: 'essay_codes' },
    score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    maxScore: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'max_score' },
    correctCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'correct_count' },
    totalMcq: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'total_mcq' },
    essayPassedCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'essay_passed_count' },
    essayTotal: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0, field: 'essay_total' },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'submitted' },
    result: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    teacherScore: { type: DataTypes.INTEGER, allowNull: true, field: 'teacher_score' },
    teacherFeedback: { type: DataTypes.TEXT, allowNull: false, defaultValue: '', field: 'teacher_feedback' },
    gradedAt: { type: DataTypes.DATE, allowNull: true, field: 'graded_at' },
    gradedBy: { type: DataTypes.UUID, allowNull: true, field: 'graded_by' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'practice_submissions', underscored: true });
}
