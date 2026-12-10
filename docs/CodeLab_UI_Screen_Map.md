# CodeLab Classroom — UI Screen Map

**Tài liệu thiết kế:** SRS-CL-001 (04/12/2026)  
**Kiểu deliverable:** Interactive HTML/CSS/JavaScript prototype, dữ liệu mẫu, không phải bản production.  
**Thiết kế mục tiêu khi triển khai:** Next.js App Router, Ant Design, Be Vietnam Pro, Monaco Editor, Express + Sequelize + PostgreSQL (Supabase).

## Các màn hình theo SRS

| ID | Route trong SRS | Màn hình trong prototype | Vai trò | Ưu tiên |
|---|---|---|---|---|
| UI-01 | `/` | Giới thiệu / Landing | Công khai | P1 |
| UI-02 | `/login`, `/register`, `/forgot-password` | Đăng nhập, đăng ký, quên mật khẩu | Khách | P0 |
| UI-03 | `/dashboard` | Tổng quan cá nhân | Học sinh / Giáo viên | P1 |
| UI-04 | `/problems` | Kho bài, lọc chủ đề/độ khó/tên | Học sinh / GV | P1 |
| UI-05 | `/problems/[slug]` | Workspace đề + code + gợi ý + console | Học sinh / GV | P1 |
| UI-06 | `/submissions/[id]` | Chi tiết code, verdict, thời gian, test case | Chủ bài / GV có quyền | P1 |
| UI-07 | `/exams` | Danh sách đề thi | Học sinh / GV | P1 |
| UI-08 | `/exams/[id]/instructions` | Luật thi, thông số, xác nhận | Học sinh | P1 |
| UI-09 | `/exams/[id]/attempt/[attemptId]` | Phòng thi, đồng hồ, navigator, đáp án | Học sinh | P1 |
| UI-10 | `/exams/[id]/result/[attemptId]` | Kết quả thi | Học sinh / GV | P1 |
| UI-11 | `/assignments` | Bài được giao và hạn nộp | Học sinh / GV | P1 |
| UI-12 | `/classrooms` | Danh sách lớp và mã lớp | Học sinh / GV | P1 |
| UI-13 | `/classrooms/[id]` | Tổng quan, thành viên, bài giao, kết quả | Thành viên có quyền | P1 |
| UI-14 | `/teacher/problems` | Danh sách bài do GV quản lý | GV | P1 |
| UI-15 | `/teacher/problems/new` | Markdown Studio + test case + metadata | GV | P1 |
| UI-16 | `/teacher/exams` | Quản lý đề thi | GV | P1 |
| UI-17 | `/teacher/exams/new` | Tạo đề theo câu hỏi, thời gian và lớp | GV | P1 |
| UI-18 | `/teacher/reports` | Báo cáo học sinh/lớp, xuất CSV mẫu | GV | P1 |
| UI-19 | `/profile`, `/settings` | Hồ sơ và cài đặt | Thành viên đăng nhập | P0/P1 |
| UI-20 | `/admin/*` | Tổng quan, Users, Taxonomy, Files, Audit, Operations | Admin | P1 |
| UI-21 | `/visualizer/bubble-sort` | Bubble Sort + Linear Search stepper | Học sinh | P2 |
| UI-22 | `/mistakes` | Sổ tay lỗi sai / ôn tập | Học sinh | P2 |
| UI-23 | `/teacher/question-bank` | Ngân hàng câu hỏi | GV | P1 |
| UI-24 | `/notifications` | Trung tâm thông báo | Tài khoản | P2 |

## Cách sử dụng

1. Mở `index.html` trong Chrome, Edge hoặc Firefox (kết nối Internet để tải Be Vietnam Pro từ Google Fonts; nếu ngoại tuyến sẽ dùng font dự phòng).
2. Dùng sidebar để chuyển giữa các màn hình. Trên mobile, cuộn ngang thanh điều hướng.
3. Dùng dropdown **Học sinh / Giáo viên / Quản trị** để xem từng workspace.
4. Thử lọc kho bài, mở editor, xem gợi ý, bắt đầu đề thi mẫu, nhập Markdown, tạo đề, thao tác với visualizer và bật dark mode.

## Phân biệt prototype và sản phẩm thật

- **Có tương tác thật ở trình duyệt:** điều hướng, role switch chỉ để xem màn hình, lọc kho bài tĩnh, quiz mẫu, bộ đếm giờ chạy client, mô phỏng Bubble Sort và Linear Search, Markdown import/preview đơn giản, export Markdown/CSV mẫu, theme, gợi ý tuần tự.
- **Chưa triển khai:** Supabase Auth, đăng ký/đăng nhập thật, backend REST, quyền theo tài nguyên, lưu dữ liệu, autosave server, Monaco Editor thực sự, Python Judge sandbox, chấm hidden test, thời gian thi do server xác nhận, dữ liệu báo cáo thật, storage upload, phân loại lỗi tự động.
- **Không được dùng trực tiếp để thi thật.** Demo timer và kết quả trắc nghiệm chạy trên client, có thể bị thay đổi; không có bảo đảm tin cậy hay lưu bài khi refresh.

## Handoff khi triển khai Next.js / Ant Design

- Dùng Ant Design Layout/Menu, Card, Table, Form, Tabs, Tag, Statistic, Drawer, Modal, Steps, Progress, Upload, Input, Select, Button, Result, notification.
- Theme bằng Ant Design `ConfigProvider` tokens, font `Be Vietnam Pro` qua `next/font/google`, cả light và dark.
- Dùng `@ant-design/nextjs-registry` ở root layout.
- `@monaco-editor/react` (client-only) thay textarea ở workspace giải bài, không chạy Python trong Express process.
- Markdown bằng `react-markdown` + `remark-gfm` và xử lý HTML/url an toàn; lưu Markdown thô và metadata riêng; test case ẩn chỉ có ở backend.
- Database, authentication và permissions phải theo SRS; UI prototype chỉ là hướng dẫn thiết kế, không phải triển khai nghiệp vụ.
- Áp dụng các trạng thái: loading, empty, error, success, pending, offline, unauthorized, forbidden, test judging và autosave failed.
