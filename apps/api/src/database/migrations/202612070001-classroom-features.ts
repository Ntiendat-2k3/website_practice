import { DataTypes, type QueryInterface } from 'sequelize';

export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.createTable('problem_classrooms', {
    problem_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'problems', key: 'id' }, onDelete: 'CASCADE' },
    classroom_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'classrooms', key: 'id' }, onDelete: 'CASCADE' },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  });
  await query.addIndex('problem_classrooms', ['problem_id', 'classroom_id'], { unique: true });
  await query.addIndex('problem_classrooms', ['classroom_id', 'problem_id']);
  await query.sequelize.query(
    `INSERT INTO problem_classrooms (problem_id, classroom_id, created_at)
     SELECT id, classroom_id, NOW() FROM problems
     WHERE visibility = 'classroom' AND classroom_id IS NOT NULL
     ON CONFLICT DO NOTHING`,
  );
  await query.sequelize.query('ALTER TABLE problems DROP CONSTRAINT IF EXISTS problems_classroom_check');
  await query.sequelize.query('ALTER TABLE problem_classrooms ENABLE ROW LEVEL SECURITY');

  await query.createTable('classroom_files', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    classroom_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'classrooms', key: 'id' }, onDelete: 'CASCADE' },
    owner_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'profiles', key: 'id' }, onDelete: 'RESTRICT' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    format: { type: DataTypes.STRING(16), allowNull: false },
    file_name: { type: DataTypes.STRING(160), allowNull: false },
    mime_type: { type: DataTypes.STRING(120), allowNull: true },
    size_bytes: { type: DataTypes.INTEGER, allowNull: true },
    content_md: { type: DataTypes.TEXT, allowNull: true },
    storage_path: { type: DataTypes.STRING(320), allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.sequelize.query("ALTER TABLE classroom_files ADD CONSTRAINT classroom_files_format_check CHECK (format IN ('markdown','pdf','docx','doc'))");
  await query.addIndex('classroom_files', ['classroom_id', 'updated_at']);
  await query.sequelize.query('ALTER TABLE classroom_files ENABLE ROW LEVEL SECURITY');

  await query.createTable('classroom_practice_sets', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    classroom_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'classrooms', key: 'id' }, onDelete: 'CASCADE' },
    owner_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'profiles', key: 'id' }, onDelete: 'RESTRICT' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    duration_minutes: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 45 },
    status: { type: DataTypes.STRING(16), allowNull: false, defaultValue: 'open' },
    problem_ids: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.sequelize.query("ALTER TABLE classroom_practice_sets ADD CONSTRAINT classroom_practice_status_check CHECK (status IN ('open','closed'))");
  await query.sequelize.query('ALTER TABLE classroom_practice_sets ADD CONSTRAINT classroom_practice_duration_check CHECK (duration_minutes BETWEEN 5 AND 240)');
  await query.addIndex('classroom_practice_sets', ['classroom_id', 'updated_at']);
  await query.sequelize.query('ALTER TABLE classroom_practice_sets ENABLE ROW LEVEL SECURITY');
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.dropTable('classroom_practice_sets');
  await query.dropTable('classroom_files');
  await query.dropTable('problem_classrooms');
}
