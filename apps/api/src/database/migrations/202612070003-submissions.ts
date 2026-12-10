import { DataTypes, type QueryInterface } from 'sequelize';

/** Tạo bảng lưu bài nộp kho bài tập và bài nộp luyện đề theo từng học sinh. */
export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.createTable('problem_submissions', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    problem_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'problems', key: 'id' },
      onDelete: 'CASCADE',
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'profiles', key: 'id' },
      onDelete: 'CASCADE',
    },
    code: { type: DataTypes.TEXT, allowNull: false },
    status: { type: DataTypes.STRING(20), allowNull: false },
    passed_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    total_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    max_score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    duration_ms: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    result: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.sequelize.query(
    "ALTER TABLE problem_submissions ADD CONSTRAINT problem_submissions_status_check CHECK (status IN ('passed','partial','failed','error'))",
  );
  await query.addIndex('problem_submissions', ['user_id', 'problem_id', 'created_at']);
  await query.addIndex('problem_submissions', ['problem_id', 'created_at']);
  await query.sequelize.query('ALTER TABLE problem_submissions ENABLE ROW LEVEL SECURITY');

  await query.createTable('practice_submissions', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    practice_set_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'classroom_practice_sets', key: 'id' },
      onDelete: 'CASCADE',
    },
    classroom_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'classrooms', key: 'id' },
      onDelete: 'CASCADE',
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'profiles', key: 'id' },
      onDelete: 'CASCADE',
    },
    mcq_answers: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    essay_codes: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    max_score: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    correct_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    total_mcq: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    essay_passed_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    essay_total: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    status: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'submitted' },
    result: { type: DataTypes.JSONB, allowNull: false, defaultValue: {} },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.sequelize.query(
    "ALTER TABLE practice_submissions ADD CONSTRAINT practice_submissions_status_check CHECK (status IN ('submitted'))",
  );
  await query.addIndex('practice_submissions', ['user_id', 'practice_set_id', 'created_at']);
  await query.addIndex('practice_submissions', ['classroom_id', 'user_id']);
  await query.sequelize.query('ALTER TABLE practice_submissions ENABLE ROW LEVEL SECURITY');
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.dropTable('practice_submissions');
  await query.dropTable('problem_submissions');
}
