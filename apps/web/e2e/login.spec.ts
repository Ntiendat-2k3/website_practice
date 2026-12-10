import { test, expect } from '@playwright/test';

test('chỉ hiển thị đăng nhập bằng tài khoản được cấp', async ({ page }) => {
  await page.goto('/login');
  await expect(page.getByRole('heading', { name: 'Chào mừng trở lại!' })).toBeVisible();
  await expect(page.getByLabel('Tên đăng nhập')).toBeVisible();
  await expect(page.getByLabel('Mật khẩu')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Tạo tài khoản' })).toHaveCount(0);
  await page.goto('/register');
  await expect(page.getByText('Không tìm thấy trang')).toBeVisible();
});
