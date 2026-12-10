import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { randomUUID } from 'node:crypto';
import { ERROR_CODES, SOLUTION_MAX_FILE_BYTES } from '@starter/shared';
import { env } from '../../config/env.js';
import { AppError } from '../../common/errors/app-error.js';

let ensuredBucket: string | undefined;

function storageClient(): SupabaseClient {
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
    throw new AppError(503, ERROR_CODES.DATABASE_UNAVAILABLE, 'Storage is not configured');
  }
  return createClient(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
}

/** Đảm bảo bucket private tồn tại trước khi tạo URL tải lên hoặc đọc file đáp án. */
async function ensurePrivateBucket(client: SupabaseClient): Promise<void> {
  const { error: checkError } = await client.storage.getBucket(env.SUPABASE_STORAGE_BUCKET);
  if (!checkError) {
    ensuredBucket = env.SUPABASE_STORAGE_BUCKET;
    return;
  }
  const { error: createError } = await client.storage.createBucket(env.SUPABASE_STORAGE_BUCKET, {
    public: false,
    fileSizeLimit: SOLUTION_MAX_FILE_BYTES,
  });
  if (createError && !/already exists/i.test(createError.message)) {
    throw new AppError(502, ERROR_CODES.INTERNAL_ERROR, 'Could not initialize storage bucket');
  }
  ensuredBucket = env.SUPABASE_STORAGE_BUCKET;
}

/** Tạo URL upload có thời hạn, luôn giới hạn đối tượng vào thư mục của chủ sở hữu. */
export async function createUploadUrl(ownerId: string, fileName: string): Promise<{ bucket: string; path: string; token: string; signedUrl: string }> {
  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120);
  if (!safeName || safeName === '.' || safeName === '..') throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, 'Invalid file name');
  const path = `${ownerId}/${randomUUID()}-${safeName}`;
  const client = storageClient();
  if (ensuredBucket !== env.SUPABASE_STORAGE_BUCKET) await ensurePrivateBucket(client);
  let { data, error } = await client.storage.from(env.SUPABASE_STORAGE_BUCKET).createSignedUploadUrl(path);
  if (error) {
    ensuredBucket = undefined;
    await ensurePrivateBucket(client);
    ({ data, error } = await client.storage.from(env.SUPABASE_STORAGE_BUCKET).createSignedUploadUrl(path));
  }
  if (error || !data) throw new AppError(502, ERROR_CODES.INTERNAL_ERROR, 'Could not create upload URL');
  return { bucket: env.SUPABASE_STORAGE_BUCKET, path, token: data.token, signedUrl: data.signedUrl };
}

/** Đọc nội dung tệp riêng tư từ Supabase Storage qua khóa máy chủ. */
export async function downloadStorageObject(path: string): Promise<Buffer> {
  const client = storageClient();
  const { data, error } = await client.storage.from(env.SUPABASE_STORAGE_BUCKET).download(path);
  if (error || !data) throw new AppError(404, ERROR_CODES.NOT_FOUND, 'Solution file not found');
  return Buffer.from(await data.arrayBuffer());
}
