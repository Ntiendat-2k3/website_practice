import { DataTypes, type QueryInterface } from 'sequelize';

export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.createTable('profiles', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    email: { type: DataTypes.STRING(320), allowNull: false },
    role: { type: DataTypes.ENUM('member', 'admin'), allowNull: false, defaultValue: 'member' },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.createTable('demo_items', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    owner_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'profiles', key: 'id' }, onDelete: 'CASCADE' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.ENUM('active', 'archived'), allowNull: false, defaultValue: 'active' },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.addIndex('demo_items', ['owner_id', 'created_at']);
  await query.addIndex('demo_items', ['owner_id', 'status']);
  // Chặn Data API truy cập trực tiếp; các truy vấn đặc quyền của API vẫn tự kiểm tra ownerId.
  await query.sequelize.query('ALTER TABLE profiles ENABLE ROW LEVEL SECURITY');
  await query.sequelize.query('ALTER TABLE demo_items ENABLE ROW LEVEL SECURITY');
  await query.sequelize.query('ALTER TABLE "SequelizeMeta" ENABLE ROW LEVEL SECURITY');
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.dropTable('demo_items');
  await query.dropTable('profiles');
  await query.sequelize.query('DROP TYPE IF EXISTS "enum_demo_items_status"');
  await query.sequelize.query('DROP TYPE IF EXISTS "enum_profiles_role"');
}
