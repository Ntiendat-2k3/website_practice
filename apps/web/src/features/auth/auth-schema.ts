import { z } from 'zod';

export const loginInputSchema = z.object({
  username: z.string({ error: 'Vui lòng nhập tên đăng nhập' }).trim().min(1, 'Vui lòng nhập tên đăng nhập').regex(/^[a-zA-Z0-9._-]+$/, 'Tên đăng nhập không hợp lệ'),
  password: z.string({ error: 'Vui lòng nhập mật khẩu' }).min(1, 'Vui lòng nhập mật khẩu'),
});

