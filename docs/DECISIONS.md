# Quyết định triển khai CodeLab Classroom

## S1 — Lớp học

- DEC-02: Quản trị viên cấp tài khoản trong Supabase Auth và `profiles`; người dùng chỉ đăng nhập, không tự đăng ký. Tài khoản `member` có quyền học sinh; admin cấp quyền giáo viên qua `PUT /api/v1/users/{id}/teacher-role`.
- Mã tham gia ngẫu nhiên 16 ký tự hex, database chỉ giữ SHA-256. Giáo viên nhận mã một lần lúc tạo hoặc đổi mã. Mã cũ hết hiệu lực ngay sau khi đổi.
- Lớp chọn tham gia ngay hoặc chờ duyệt. Thành viên đã bị từ chối hoặc loại khỏi lớp không thể tự tham gia lại bằng cùng mã; giáo viên cần quy trình mời lại ở giai đoạn sau.
- Chủ lớp là `owner_id`. Người có quyền `admin` có thể quản lý lớp theo chính sách quản trị. Thành viên chờ duyệt chỉ xem được thông tin lớp, không xem danh sách thành viên.
- Vai trò `member/admin` của base được giữ để không phá migration cũ; API ánh xạ `member` thành `student`, lưu quyền `teacher` ở `user_roles`. Quyền trên lớp luôn kiểm tra quan hệ sở hữu/thành viên trong database.
- Chưa chạy migration trên Supabase từ xa. Chỉ chạy trên database phát triển sau khi kiểm tra `DATABASE_URL` và có backup/phương án khôi phục phù hợp.

## S1 — Kho bài và Markdown Studio

- Giáo viên sở hữu bài; admin có thể quản lý theo vai trò hệ thống. Bài `classroom` chỉ được xuất bản cho lớp đang hoạt động do giáo viên sở hữu. Học sinh phải là thành viên `active` mới đọc được bài của lớp.
- Nội dung Markdown và cấu hình chấm được lưu theo revision bất biến. Bản đã công bố giữ nguyên khi giáo viên sửa bản nháp mới; lưu nháp dùng `expectedVersion` để báo xung đột giữa hai tab.
- Test ẩn và đáp án mẫu chỉ trả cho chủ bài/admin. Học sinh chỉ nhận test mẫu. Bài `unlisted` không xuất hiện trong kho, nhưng tài khoản đã đăng nhập có thể mở qua liên kết trực tiếp. Chưa mở truy cập bài public cho khách chưa đăng nhập.
- Front matter import chỉ nhận các trường trong whitelist và giá trị scalar hoặc mảng JSON; không diễn giải YAML mở rộng. Markdown preview dùng `marked` cùng `DOMPurify` đã có trong cây dependency để hỗ trợ GFM và loại bỏ HTML/URL nguy hiểm.
- Có thể xuất bản sau khi cấu hình nội dung, đáp án mẫu, test mẫu và test ẩn. Việc chạy xác minh đáp án mẫu cần judge sandbox ở S2; chưa cho chạy thử hay nộp code, và UI ghi rõ trạng thái này.
