import { DataTypes, type QueryInterface } from 'sequelize';

export async function up({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.addColumn('classroom_practice_sets', 'questions', {
    type: DataTypes.JSONB,
    allowNull: false,
    defaultValue: [],
  });
}

export async function down({ context: query }: { context: QueryInterface }): Promise<void> {
  await query.removeColumn('classroom_practice_sets', 'questions');
}
