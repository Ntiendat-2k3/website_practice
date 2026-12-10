import { createDatabase } from './sequelize.js';

// Bộ nền tảng không tạo tài khoản hoặc dữ liệu giả trong môi trường thật.
const database = createDatabase();
if (!database) throw new Error('DATABASE_URL is required for seed checks');
try {
  await database.authenticate();
  console.info('No default seed data; create users through Supabase Auth.');
} finally {
  await database.close();
}
