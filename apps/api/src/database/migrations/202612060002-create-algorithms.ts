import { DataTypes, type QueryInterface } from 'sequelize';

export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.createTable('algorithms', {
    id: { type: DataTypes.UUID, primaryKey: true, allowNull: false },
    owner_id: { type: DataTypes.UUID, allowNull: false, references: { model: 'profiles', key: 'id' }, onDelete: 'RESTRICT' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    topic: { type: DataTypes.STRING(80), allowNull: false, defaultValue: '' },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    file_name: { type: DataTypes.STRING(160), allowNull: false },
    html_content: { type: DataTypes.TEXT, allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false },
    updated_at: { type: DataTypes.DATE, allowNull: false },
  });
  await query.addIndex('algorithms', ['updated_at']);
  await query.addIndex('algorithms', ['topic']);
  await query.addIndex('algorithms', ['title']);
  await query.sequelize.query('ALTER TABLE algorithms ENABLE ROW LEVEL SECURITY');
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.dropTable('algorithms');
}
