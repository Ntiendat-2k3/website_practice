import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Umzug, SequelizeStorage } from 'umzug';
import { createDatabase } from './sequelize.js';

const database = createDatabase();
if (!database) throw new Error('DATABASE_URL is required for migrations');
const extension = import.meta.url.endsWith('.ts') ? 'ts' : 'js';
const directory = dirname(fileURLToPath(import.meta.url));
const migrator = new Umzug({
  migrations: { glob: join(directory, 'migrations', `*.${extension}`).replaceAll('\\', '/') },
  context: database.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize: database }),
  logger: console,
});

try {
  await database.authenticate();
  await migrator.up();
} finally {
  await database.close();
}
