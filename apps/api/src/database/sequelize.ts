import { Sequelize } from 'sequelize';
import { env } from '../config/env.js';
import { initModels } from './models/index.js';

export function createDatabase(url = env.DATABASE_URL): Sequelize | undefined {
  if (!url) return undefined;
  const sequelize = new Sequelize(url, {
    dialect: 'postgres',
    logging: false,
    pool: { max: env.DATABASE_POOL_MAX, min: 0, acquire: 30_000, idle: 10_000 },
    dialectOptions: env.DATABASE_SSL === 'true' ? { ssl: { require: true, rejectUnauthorized: true } } : {},
  });
  initModels(sequelize);
  return sequelize;
}
