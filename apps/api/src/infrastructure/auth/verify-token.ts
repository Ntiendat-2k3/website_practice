import { createRemoteJWKSet, decodeJwt, decodeProtectedHeader, errors, jwtVerify } from 'jose';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { AppError } from '../../common/errors/app-error.js';
import { ERROR_CODES } from '@starter/shared';

const claimsSchema = z.object({ sub: z.uuid(), email: z.email() });
const issuer = env.JWT_ISSUER ?? (env.SUPABASE_URL ? `${env.SUPABASE_URL.replace(/\/$/, '')}/auth/v1` : undefined);
const jwks = env.SUPABASE_URL ? createRemoteJWKSet(new URL(`${env.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/.well-known/jwks.json`)) : undefined;
const authClient = env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY
  ? createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  : undefined;

/** Xác minh JWT bất đối xứng bằng JWKS; HS256 cũ được Auth server xác minh từ xa. */
export async function verifyAccessToken(token: string): Promise<{ id: string; email: string }> {
  if (!jwks || !issuer) throw new AppError(503, ERROR_CODES.AUTH_UNAVAILABLE, 'Authentication is not configured');
  try {
    const header = decodeProtectedHeader(token);
    if (header.alg === 'HS256') {
      if (!authClient) throw new AppError(503, ERROR_CODES.AUTH_UNAVAILABLE, 'Legacy token verification is not configured');
      const { data, error } = await authClient.auth.getUser(token);
      if (error && (error.status === undefined || error.status >= 500 || error.status === 0)) throw new AppError(503, ERROR_CODES.AUTH_UNAVAILABLE, 'Authentication service is unavailable');
      const user = data.user;
      if (error || !user?.email) throw new Error('Invalid user token');
      const claims = decodeJwt(token);
      const audience = claims.aud;
      if (claims.sub !== user.id || claims.iss !== issuer || !claims.exp || claims.exp <= Date.now() / 1000
        || !(typeof audience === 'string' ? audience === env.JWT_AUDIENCE : audience?.includes(env.JWT_AUDIENCE))) {
        throw new Error('Invalid token claims');
      }
      return { id: user.id, email: user.email };
    }
    let payload;
    try {
      ({ payload } = await jwtVerify(token, jwks, { issuer, audience: env.JWT_AUDIENCE }));
    } catch (error) {
      if (error instanceof errors.JWKSTimeout || (error instanceof TypeError && error.message === 'fetch failed')) {
        throw new AppError(503, ERROR_CODES.AUTH_UNAVAILABLE, 'Authentication service is unavailable');
      }
      throw error;
    }
    const claims = claimsSchema.parse(payload);
    return { id: claims.sub, email: claims.email };
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, 'Invalid or expired session');
  }
}
