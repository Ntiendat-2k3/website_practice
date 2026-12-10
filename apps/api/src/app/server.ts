import { createServer } from 'node:http';
import { createApp } from './app.js';
import { createDatabase } from '../database/sequelize.js';
import { env } from '../config/env.js';
import { logger } from '../infrastructure/logging/logger.js';

const database = createDatabase();
const server = createServer(createApp({ ...(database ? { database } : {}) }));
server.listen(env.API_PORT, () => logger.info({ port: env.API_PORT }, 'API listening'));

let stopping = false;
async function shutdown(signal: string) {
  if (stopping) return;
  stopping = true;
  logger.info({ signal }, 'shutting down');
  try {
    await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    await database?.close();
    process.exitCode = 0;
  }
  catch (error) { logger.error({ err: error }, 'database close failed'); process.exitCode = 1; }
}
process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
