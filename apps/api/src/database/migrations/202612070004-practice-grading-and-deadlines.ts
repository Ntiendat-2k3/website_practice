import { DataTypes, type QueryInterface } from 'sequelize';

/** Bổ sung hạn nộp, số lần làm tối đa cho đề luyện tập và cột điểm/nhận xét giáo viên cho bài nộp. */
export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.addColumn('classroom_practice_sets', 'due_at', {
    type: DataTypes.DATE,
    allowNull: true,
  });
  await query.addColumn('classroom_practice_sets', 'max_attempts', {
    type: DataTypes.INTEGER,
    allowNull: true,
  });

  await query.addColumn('practice_submissions', 'teacher_score', {
    type: DataTypes.INTEGER,
    allowNull: true,
  });
  await query.addColumn('practice_submissions', 'teacher_feedback', {
    type: DataTypes.TEXT,
    allowNull: false,
    defaultValue: '',
  });
  await query.addColumn('practice_submissions', 'graded_at', {
    type: DataTypes.DATE,
    allowNull: true,
  });
  await query.addColumn('practice_submissions', 'graded_by', {
    type: DataTypes.UUID,
    allowNull: true,
    references: { model: 'profiles', key: 'id' },
    onDelete: 'SET NULL',
  });
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.removeColumn('practice_submissions', 'graded_by');
  await query.removeColumn('practice_submissions', 'graded_at');
  await query.removeColumn('practice_submissions', 'teacher_feedback');
  await query.removeColumn('practice_submissions', 'teacher_score');
  await query.removeColumn('classroom_practice_sets', 'max_attempts');
  await query.removeColumn('classroom_practice_sets', 'due_at');
}
