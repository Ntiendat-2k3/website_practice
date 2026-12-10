# Trạng thái triển khai CodeLab Classroom

Tài liệu thiết kế `CodeLab_Classroom_UI_All_Screens.html` có 24 nhóm màn hình. Mã nguồn hiện triển khai nền tảng xác thực/lớp học và phần đầu của Sprint S1; prototype không được dùng làm dữ liệu nghiệp vụ.

| Yêu cầu SRS | Tệp chính | Kiểm tra | Trạng thái |
| --- | --- | --- | --- |
| FR-CAT-01 | `apps/web/src/features/problems/problem-catalog.tsx`, `apps/api/src/modules/problems/infrastructure/sequelize-problem-repository.ts` | `database.integration.test.ts` | Một phần: tìm tên, chủ đề, độ khó, phân trang và URL; chưa có đã giải/người tạo/sắp xếp do chưa có submissions |
| FR-CAT-02, FR-CAT-04, FR-CAT-06 | `packages/shared/src/schemas/problem.ts`, `apps/api/src/modules/problems/application/problem-service.ts` | `problem-service.test.ts`, `database.integration.test.ts` | Một phần: bản nháp, công bố, lưu trữ, public/unlisted/classroom có quyền; chưa mở bài public cho khách |
| FR-CAT-05 | `apps/web/src/features/problems/problem-workspace.tsx`, `apps/web/src/components/common/markdown-view.tsx` | `markdown-view.test.tsx` | Một phần: Markdown GFM, ví dụ, phiên bản; chưa có ảnh private qua Storage |
| FR-MD-01, FR-MD-02, FR-MD-03, FR-MD-04 | `apps/web/src/features/problems/problem-studio.tsx` | Typecheck, build | Một phần: import UTF-8, source/preview/split, export, front matter whitelist; chưa hỗ trợ toàn bộ cú pháp YAML |
| FR-MD-06 | `apps/web/src/components/common/markdown-view.tsx` | `markdown-view.test.tsx` | Đã có lọc HTML/URL nguy hiểm trong preview |
| FR-MD-07, FR-MD-08, FR-MD-09 | `apps/web/src/features/problems/problem-studio.tsx`, `apps/api/src/modules/problems/infrastructure/sequelize-problem-repository.ts` | `problem-service.test.ts`, `database.integration.test.ts` | Một phần: autosave sau lần lưu đầu, conflict version, publish revision, in đề; chưa có khôi phục revision |
| FR-AUTHOR-01, FR-AUTHOR-02, FR-AUTHOR-03, FR-AUTHOR-07 | `apps/web/src/features/problems/problem-studio.tsx`, `apps/api/src/modules/problems/application/problem-service.ts` | `problem-service.test.ts`, `database.integration.test.ts` | Một phần: cấu hình Python, test mẫu/ẩn, phân quyền chủ bài; chưa chạy kiểm tra đáp án mẫu bằng judge |
| Màn mô tả thuật toán tùy chỉnh | `apps/web/src/features/visualizer/algorithm-visualizer.tsx`, `algorithm-html.ts` | `algorithm-html.test.ts`, typecheck, build | Người dùng đặt tên, nhập file HTML UTF-8 và xem trước trong iframe sandbox; dữ liệu chỉ giữ trong phiên trình duyệt |

Migration `202612060001-create-problems.ts` đã chạy trên PostgreSQL phát triển cục bộ sau khi tạo backup. Chưa chạy trên Supabase từ xa. Các màn hình submissions, exams, assignments, reports và judge sandbox thuộc các giai đoạn tiếp theo trong SRS và chưa hoạt động.
