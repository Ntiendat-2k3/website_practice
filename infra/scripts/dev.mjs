import { spawn } from 'node:child_process';
import { closeSync, existsSync, openSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { connect } from 'node:net';
import { dirname, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const requireApi = createRequire(new URL('../../apps/api/package.json', import.meta.url));
const requireWeb = createRequire(new URL('../../apps/web/package.json', import.meta.url));
const { Client } = requireApi('pg');
const apiDir = fileURLToPath(new URL('../../apps/api/', import.meta.url));
const webDir = fileURLToPath(new URL('../../apps/web/', import.meta.url));
let startedPostgres;

function spawnNpm(args) {
  return process.env.npm_execpath
    ? spawn(process.execPath, [process.env.npm_execpath, ...args], { stdio: 'inherit', windowsHide: true })
    : spawn('npm', args, { stdio: 'inherit', shell: process.platform === 'win32', windowsHide: true });
}

function spawnDev(command, args, cwd) {
  return spawn(process.execPath, [command, ...args], {
    cwd, stdio: 'inherit', windowsHide: true,
  });
}

function stopLocalPostgres() {
  if (!startedPostgres) return;
  const { dataDir, pgCtl } = startedPostgres;
  startedPostgres = undefined;
  const stopper = spawn(pgCtl, ['stop', '-D', dataDir, '-m', 'fast', '-w'], {
    stdio: 'inherit', windowsHide: true,
  });
  stopper.once('error', (error) => console.error(`Không dừng được PostgreSQL cục bộ: ${error.message}`));
}

function portIsOpen(host, port) {
  return new Promise((resolvePort) => {
    const socket = connect({ host, port });
    socket.setTimeout(500);
    socket.once('connect', () => { socket.destroy(); resolvePort(true); });
    socket.once('error', () => resolvePort(false));
    socket.once('timeout', () => { socket.destroy(); resolvePort(false); });
  });
}

async function verifyDatabase(connectionString, host, port) {
  const client = new Client({ connectionString, connectionTimeoutMillis: 1000 });
  try {
    await client.connect();
    await client.query('SELECT 1');
    return true;
  } catch (error) {
    if (['57P03', 'ECONNREFUSED', 'ETIMEDOUT'].includes(error.code)) return false;
    throw new Error(`PostgreSQL tại ${host}:${port} không kết nối được bằng DATABASE_URL (mã ${error.code ?? 'unknown'}).`);
  } finally {
    await client.end().catch(() => {});
  }
}

async function waitForDatabase(connectionString, host, port, server, logFile) {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (server && (server.startError || server.exitCode !== null)) break;
    if (await portIsOpen(host, port) && await verifyDatabase(connectionString, host, port)) return;
    await delay(500);
  }
  throw new Error(`PostgreSQL không sẵn sàng tại ${host}:${port}${logFile ? `; xem ${logFile}` : ''}`);
}

async function ensureLocalPostgres() {
  if (!process.env.LOCAL_POSTGRES_DIR) return;

  if (!process.env.DATABASE_URL) throw new Error('LOCAL_POSTGRES_DIR cần DATABASE_URL.');
  const url = new URL(process.env.DATABASE_URL);
  const host = url.hostname;
  const port = Number(url.port || 5432);
  if (!['localhost', '127.0.0.1'].includes(host)) {
    throw new Error('Chỉ tự khởi động PostgreSQL cho DATABASE_URL cục bộ.');
  }

  const dataDir = resolve(process.env.LOCAL_POSTGRES_DIR);
  const versionFile = join(dataDir, 'PG_VERSION');
  if (!existsSync(versionFile)) throw new Error(`Không tìm thấy PostgreSQL data directory: ${dataDir}`);

  if (await portIsOpen(host, port)) {
    await waitForDatabase(process.env.DATABASE_URL, host, port);
    return;
  }

  const version = readFileSync(versionFile, 'utf8').trim();
  const postgres = process.env.LOCAL_POSTGRES_BIN ?? (process.platform === 'win32'
    ? join(process.env.ProgramFiles ?? 'C:\\Program Files', 'PostgreSQL', version, 'bin', 'postgres.exe')
    : 'postgres');
  if (process.platform === 'win32' && !existsSync(postgres)) {
    throw new Error(`Không tìm thấy PostgreSQL ${version}: ${postgres}`);
  }

  const logFile = join(dataDir, 'dev-server.log');
  const log = openSync(logFile, 'a');
  const server = spawn(postgres, ['-D', dataDir, '-p', String(port), '-h', host], {
    detached: true, stdio: ['ignore', log, log], windowsHide: true,
  });
  closeSync(log);
  startedPostgres = {
    dataDir,
    pgCtl: process.platform === 'win32' ? join(dirname(postgres), 'pg_ctl.exe') : 'pg_ctl',
  };
  server.once('error', (error) => { server.startError = error; });
  server.unref();

  await waitForDatabase(process.env.DATABASE_URL, host, port, server, logFile);
  console.log(`PostgreSQL sẵn sàng tại ${host}:${port}`);
}

const build = spawnNpm(['run', 'build', '-w', '@starter/shared']);

build.on('exit', async (code) => {
  if (code !== 0) process.exit(code ?? 1);
  try {
    const apiPort = Number(process.env.API_PORT || 4000);
    for (const port of [3000, apiPort]) {
      if (await portIsOpen('127.0.0.1', port)) {
        throw new Error(`Cổng ${port} đang được sử dụng. Hãy dừng phiên dev cũ trước khi chạy lại.`);
      }
    }
    await ensureLocalPostgres();
  } catch (error) {
    console.error(error.message);
    stopLocalPostgres();
    process.exit(1);
  }
  const children = [
    spawnDev(requireApi.resolve('tsx/cli'), ['watch', 'src/app/server.ts'], apiDir),
    spawnDev(requireWeb.resolve('next/dist/bin/next'), ['dev', '--hostname', '0.0.0.0', '--port', '3000'], webDir),
  ];
  let stopping = false;
  const stop = () => {
    if (stopping) return;
    stopping = true;
    children.forEach((child) => child.kill());
    stopLocalPostgres();
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
  children.forEach((child) => child.on('exit', (exitCode) => {
    if (!stopping) {
      process.exitCode = exitCode ?? 1;
      stop();
    }
  }));
});
