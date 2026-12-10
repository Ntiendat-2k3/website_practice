import { DataTypes, Model, type CreationOptional, type InferAttributes, type InferCreationAttributes, type Sequelize } from 'sequelize';

export class AlgorithmModel extends Model<InferAttributes<AlgorithmModel>, InferCreationAttributes<AlgorithmModel>> {
  declare id: CreationOptional<string>;
  declare ownerId: string;
  declare title: string;
  declare topic: CreationOptional<string>;
  declare description: CreationOptional<string>;
  declare fileName: string;
  declare htmlContent: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export function initAlgorithmModel(sequelize: Sequelize): void {
  AlgorithmModel.init({
    id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
    ownerId: { type: DataTypes.UUID, allowNull: false, field: 'owner_id' },
    title: { type: DataTypes.STRING(160), allowNull: false },
    topic: { type: DataTypes.STRING(80), allowNull: false, defaultValue: '' },
    description: { type: DataTypes.TEXT, allowNull: false, defaultValue: '' },
    fileName: { type: DataTypes.STRING(160), allowNull: false, field: 'file_name' },
    htmlContent: { type: DataTypes.TEXT, allowNull: false, field: 'html_content' },
    createdAt: DataTypes.DATE,
    updatedAt: DataTypes.DATE,
  }, { sequelize, tableName: 'algorithms', underscored: true });
}
