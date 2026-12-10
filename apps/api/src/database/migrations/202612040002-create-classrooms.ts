import { DataTypes, type QueryInterface } from 'sequelize';

export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.createTable('user_roles', {
    user_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, references: { model: 'profiles', key: 'id' }, onDelete: 'CASCADE' },
    role: { type: DataTypes.STRING(32), allowNull: false, primaryKey: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.sequelize.query("ALTER TABLE user_roles ADD CONSTRAINT user_roles_role_check CHECK (role = 'teacher')");
  await query.createTable('classrooms', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    owner_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'profiles', key: 'id' }, onDelete: 'RESTRICT' },
    name: { type: DataTypes.STRING(160), allowNull: false },
    class_code: { type: DataTypes.STRING(32), allowNull: false },
    school_year: { type: DataTypes.STRING(20), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    join_code_hash: { type: DataTypes.STRING(64), allowNull: false, unique: true },
    join_policy: { type: DataTypes.ENUM('open', 'approval'), allowNull: false, defaultValue: 'open' },
    status: { type: DataTypes.ENUM('active', 'archived'), allowNull: false, defaultValue: 'active' },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.addIndex('classrooms', ['owner_id', 'status']);
  await query.createTable('class_members', {
    classroom_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, references: { model: 'classrooms', key: 'id' }, onDelete: 'CASCADE' },
    user_id: { type: DataTypes.UUID, allowNull: false, primaryKey: true, references: { model: 'profiles', key: 'id' }, onDelete: 'RESTRICT' },
    status: { type: DataTypes.ENUM('pending', 'active', 'rejected', 'removed'), allowNull: false },
    removed_reason: { type: DataTypes.STRING(500), allowNull: true },
    joined_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.addIndex('class_members', ['user_id', 'status']);
  await query.createTable('audit_logs', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    actor_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'profiles', key: 'id' }, onDelete: 'RESTRICT' },
    action: { type: DataTypes.STRING(80), allowNull: false },
    resource_type: { type: DataTypes.STRING(80), allowNull: false },
    resource_id: { type: DataTypes.UUID, allowNull: false },
    before_json: { type: DataTypes.JSONB, allowNull: true },
    after_json: { type: DataTypes.JSONB, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.addIndex('audit_logs', ['resource_type', 'resource_id', 'created_at']);
  for (const table of ['user_roles', 'classrooms', 'class_members', 'audit_logs']) {
    await query.sequelize.query(`ALTER TABLE ${table} ENABLE ROW LEVEL SECURITY`);
  }
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.dropTable('audit_logs');
  await query.dropTable('class_members');
  await query.dropTable('classrooms');
  await query.dropTable('user_roles');
  await query.sequelize.query('DROP TYPE IF EXISTS "enum_class_members_status"');
  await query.sequelize.query('DROP TYPE IF EXISTS "enum_classrooms_join_policy"');
  await query.sequelize.query('DROP TYPE IF EXISTS "enum_classrooms_status"');
}
