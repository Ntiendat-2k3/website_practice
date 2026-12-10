const internalEmailDomain = 'users.example.com';

/** Supabase dùng email làm định danh; người dùng ERP đăng nhập bằng tên được cấp. */
export function loginEmail(username: string): string {
  return `${username.toLowerCase()}@${internalEmailDomain}`;
}

export function accountName(email: string): string {
  const suffix = `@${internalEmailDomain}`;
  return email.endsWith(suffix) ? email.slice(0, -suffix.length) : email;
}
