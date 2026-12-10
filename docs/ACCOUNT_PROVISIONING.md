# Cấp tài khoản ERP

Chỉ quản trị viên chạy lệnh cấp tài khoản trên máy có quyền truy cập Supabase và PostgreSQL. Lệnh đọc `SUPABASE_SECRET_KEY` và `DATABASE_URL` từ `.env`, tạo người dùng trong Supabase Auth rồi tạo `profiles` với quyền tương ứng. Mật khẩu được nhập trực tiếp trong terminal và không được lưu vào mã nguồn hay lịch sử lệnh.

```powershell
npm.cmd run account:provision -- admin admin
npm.cmd run account:provision -- khang member
```

Đăng nhập trên web bằng `admin` hoặc `khang` và mật khẩu đã nhập. Email kỹ thuật `@users.example.com` chỉ dùng làm định danh cho Supabase Auth, không dùng để nhận thư khôi phục mật khẩu. Nếu tạo `profiles` thất bại, lệnh hoàn tác người dùng Auth vừa tạo.

Để chặn đăng ký trực tiếp qua API công khai của Supabase, tắt **Allow new users to sign up** trong **Authentication → General configuration** của dự án Supabase. API ứng dụng chỉ chấp nhận người dùng đã có `profiles` được cấp.
