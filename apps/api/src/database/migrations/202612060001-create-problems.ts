import { DataTypes, type QueryInterface } from 'sequelize';

export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.createTable('problems', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    owner_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'profiles', key: 'id' }, onDelete: 'RESTRICT' },
    slug: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    title: { type: DataTypes.STRING(160), allowNull: false },
    difficulty: { type: DataTypes.STRING(10), allowNull: false },
    topic: { type: DataTypes.STRING(80), allowNull: false },
    tags: { type: DataTypes.JSONB, allowNull: false, defaultValue: [] },
    visibility: { type: DataTypes.STRING(12), allowNull: false },
    classroom_id: { type: DataTypes.UUID, allowNull: true, references: { model: 'classrooms', key: 'id' }, onDelete: 'RESTRICT' },
    status: { type: DataTypes.STRING(12), allowNull: false, defaultValue: 'draft' },
    current_version: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    published_version: { type: DataTypes.INTEGER, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.sequelize.query("ALTER TABLE problems ADD CONSTRAINT problems_difficulty_check CHECK (difficulty IN ('easy','medium','hard'))");
  await query.sequelize.query("ALTER TABLE problems ADD CONSTRAINT problems_visibility_check CHECK (visibility IN ('public','unlisted','classroom'))");
  await query.sequelize.query("ALTER TABLE problems ADD CONSTRAINT problems_status_check CHECK (status IN ('draft','published','archived'))");
  await query.sequelize.query('ALTER TABLE problems ADD CONSTRAINT problems_version_check CHECK (current_version > 0 AND (published_version IS NULL OR published_version BETWEEN 1 AND current_version))');
  await query.sequelize.query("ALTER TABLE problems ADD CONSTRAINT problems_classroom_check CHECK ((visibility = 'classroom') = (classroom_id IS NOT NULL))");
  await query.addIndex('problems', ['owner_id', 'updated_at']);
  await query.addIndex('problems', ['status', 'visibility', 'updated_at']);
  await query.addIndex('problems', ['classroom_id', 'status']);
  await query.createTable('problem_revisions', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    problem_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'problems', key: 'id' }, onDelete: 'RESTRICT' },
    version: { type: DataTypes.INTEGER, allowNull: false },
    snapshot: { type: DataTypes.JSONB, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.addIndex('problem_revisions', ['problem_id', 'version'], { unique: true });
  await query.sequelize.query('ALTER TABLE problem_revisions ADD CONSTRAINT problem_revisions_version_check CHECK (version > 0)');
  await query.sequelize.query('ALTER TABLE problems ENABLE ROW LEVEL SECURITY');
  await query.sequelize.query('ALTER TABLE problem_revisions ENABLE ROW LEVEL SECURITY');
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.dropTable('problem_revisions');
  await query.dropTable('problems');
}
