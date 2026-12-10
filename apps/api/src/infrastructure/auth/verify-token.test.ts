import { afterEach, describe, expect, it, vi } from 'vitest';
import { generateKeyPair, SignJWT } from 'jose';
import { verifyAccessToken } from './verify-token.js';

vi.mock('../../config/env.js', () => ({
  env: {
    SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_PUBLISHABLE_KEY: undefined,
    JWT_ISSUER: 'https://project.supabase.co/auth/v1',
    JWT_AUDIENCE: 'authenticated',
  },
}));

afterEach(() => vi.unstubAllGlobals());

describe('verifyAccessToken', () => {
  it('báo dịch vụ xác thực không khả dụng khi không tải được JWKS', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('fetch failed')));
    const { privateKey } = await generateKeyPair('ES256');
    const token = await new SignJWT({ sub: '00000000-0000-4000-8000-000000000001', email: 'test@users.example.com' })
      .setProtectedHeader({ alg: 'ES256' })
      .setIssuer('https://project.supabase.co/auth/v1')
      .setAudience('authenticated')
      .setExpirationTime('1h')
      .sign(privateKey);

    await expect(verifyAccessToken(token)).rejects.toMatchObject({ status: 503, code: 'AUTH_UNAVAILABLE' });
  });

  it('vẫn từ chối token sai định dạng', async () => {
    await expect(verifyAccessToken('not-a-jwt')).rejects.toMatchObject({ status: 401, code: 'UNAUTHORIZED' });
  });
});
