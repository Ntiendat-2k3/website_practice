import { createRequire } from 'node:module';
import { loginEmail } from '@starter/shared';

const requireApi = createRequire(new URL('../../apps/api/package.json', import.meta.url));
const { createClient } = requireApi('@supabase/supabase-js');
const { Client } = requireApi('pg');

const [rawUsername, role] = process.argv.slice(2);
const username = rawUsername?.toLowerCase();
if (!username || !/^[a-z0-9._-]+$/.test(username) || !['admin', 'member'].includes(role)) {
  console.error('Cách dùng: node --env-file=.env infra/scripts/provision-account.mjs <tên-đăng-nhập> <admin|member>');
  process.exit(1);
}
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SECRET_KEY || !process.env.DATABASE_URL) {
  console.error('Cần SUPABASE_URL, SUPABASE_SECRET_KEY và DATABASE_URL trong .env.');
  process.exit(1);
}

/** Nhập mật khẩu trong terminal mà không đưa vào lịch sử lệnh hoặc tệp cấu hình. */
function readPassword() {
  if (!process.stdin.isTTY) throw new Error('Hãy chạy lệnh trong terminal để nhập mật khẩu.');
  return new Promise((resolve, reject) => {
    let password = '';
    process.stdout.write('Mật khẩu mới: ');
    process.stdin.setRawMode(true);
    process.stdin.setEncoding('utf8');
    process.stdin.resume();
    const finish = (error) => {
      process.stdin.off('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
      if (error) reject(error);
      else resolve(password);
    };
    const onData = (chunk) => {
      for (const character of chunk) {
        if (character === '\r' || character === '\n') return finish();
        if (character === '\u0003') return finish(new Error('Đã hủy.'));
        if (character === '\u007f' || character === '\b') {
          if (password) { password = password.slice(0, -1); process.stdout.write('\b \b'); }
        } else if (character >= ' ') {
          password += character;
          process.stdout.write('*');
        }
      }
    };
    process.stdin.on('data', onData);
  });
}

const email = loginEmail(username);
const database = new Client({
  connectionString: process.env.DATABASE_URL,
  connectionTimeoutMillis: 5000,
  ...(process.env.DATABASE_SSL === 'true' ? { ssl: { require: true, rejectUnauthorized: true } } : {}),
});
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

try {
  await database.connect();
  await database.query('SELECT 1 FROM profiles LIMIT 1');
  console.log(`Cấp tài khoản ${username} (${role}) trên ${new URL(process.env.SUPABASE_URL).host}; profile tại ${new URL(process.env.DATABASE_URL).host}.`);
  const password = await readPassword();
  if (password.length < 6) throw new Error('Mật khẩu cần ít nhất 6 ký tự.');

  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) throw new Error(`Supabase Auth: ${error?.message ?? 'Không nhận được mã tài khoản'}`);

  try {
    await database.query(
      'INSERT INTO profiles (id, email, role, created_at, updated_at) VALUES ($1, $2, $3, NOW(), NOW())',
      [data.user.id, email, role],
    );
  } catch (cause) {
    const { error: rollbackError } = await supabase.auth.admin.deleteUser(data.user.id);
    if (rollbackError) throw new Error(`Không tạo được profile và không thể hoàn tác tài khoản Auth ${data.user.id}: ${cause.message}; ${rollbackError.message}`);
    throw new Error(`Không tạo được profile; tài khoản Auth mới đã được hoàn tác: ${cause.message}`);
  }
  console.log(`Đã cấp tài khoản ${username} với quyền ${role}.`);
} catch (cause) {
  console.error(cause instanceof Error ? cause.message : String(cause));
  process.exitCode = 1;
} finally {
  await database.end().catch(() => {});
}
