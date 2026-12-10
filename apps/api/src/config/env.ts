import { config } from 'dotenv';
import { fileURLToPath } from 'node:url';
config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });
import { z } from 'zod';

const optionalUrl = z.preprocess((value) => value === '' ? undefined : value, z.url().optional());
const optionalDatabaseUrl = z.preprocess((value) => value === '' ? undefined : value,
  z.url().refine((value) => ['postgres:', 'postgresql:'].includes(new URL(value).protocol), 'Use a PostgreSQL URL').optional());
const optionalText = z.preprocess((value) => value === '' ? undefined : value, z.string().min(1).optional());

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: optionalDatabaseUrl,
  DATABASE_SSL: z.enum(['true', 'false']).default('false'),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(50).default(5),
  SUPABASE_URL: optionalUrl,
  SUPABASE_PUBLISHABLE_KEY: optionalText,
  SUPABASE_SECRET_KEY: optionalText,
  SUPABASE_STORAGE_BUCKET: z.string().min(1).default('uploads'),
  CORS_ORIGINS: z.string().default('http://localhost:3000'),
  TRUST_PROXY: z.enum(['true', 'false']).default('false'),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
  JWT_ISSUER: optionalUrl,
  JWT_AUDIENCE: z.string().min(1).default('authenticated'),
}).superRefine((value, context) => {
  if (value.NODE_ENV === 'production') {
    if (!value.DATABASE_URL) context.addIssue({ code: 'custom', path: ['DATABASE_URL'], message: 'Required in production' });
    if (!value.SUPABASE_URL) context.addIssue({ code: 'custom', path: ['SUPABASE_URL'], message: 'Required in production' });
    if (!value.SUPABASE_PUBLISHABLE_KEY) context.addIssue({ code: 'custom', path: ['SUPABASE_PUBLISHABLE_KEY'], message: 'Required in production' });
  }
});

export const env = schema.parse(process.env);
export const corsOrigins = env.CORS_ORIGINS.split(',').map((origin) => new URL(z.url().parse(origin.trim())).origin);
