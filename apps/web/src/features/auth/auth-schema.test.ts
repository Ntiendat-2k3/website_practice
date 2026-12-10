import { describe, expect, it } from 'vitest';
import { loginInputSchema } from './auth-schema';
import { accountName, loginEmail } from '@starter/shared';

describe('đăng nhập bằng tài khoản được cấp', () => {
  it('từ chối tên đăng nhập không hợp lệ hoặc thiếu mật khẩu', () => {
    expect(loginInputSchema.safeParse({ username: 'admin@other.com', password: 'password' }).success).toBe(false);
    expect(loginInputSchema.safeParse({ username: 'admin', password: '' }).success).toBe(false);
  });
  it('chuyển tên đăng nhập sang định danh Supabase', () => {
    expect(loginEmail(loginInputSchema.parse({ username: ' Admin ', password: 'password' }).username)).toBe('admin@users.example.com');
    expect(accountName('admin@users.example.com')).toBe('admin');
  });
});
