# SOFTWARE REQUIREMENTS SPECIFICATION (SRS)
## CodeLab Classroom — Nền tảng luyện lập trình, giao bài và thi trực tuyến

| Thuộc tính | Giá trị |
|---|---|
| Mã tài liệu | SRS-CL-001 |
| Phiên bản | 1.0 — bản đề xuất để phân tích, thiết kế và giao Codex thực hiện |
| Ngày lập | 04/12/2026 |
| Trạng thái | **Draft for review** — chưa phải yêu cầu đã nghiệm thu |
| Ngôn ngữ | Tiếng Việt |
| Đối tượng | Chủ sản phẩm, giáo viên, lập trình viên, QA, AI coding agent |
| Nền tảng | Web responsive: máy tính, máy tính bảng, điện thoại |
| Căn cứ | Các yêu cầu sản phẩm và stack đã thống nhất trong cuộc trao đổi |

> **Phạm vi tài liệu:** Đặc tả **chức năng nghiệp vụ của website CodeLab Classroom**, triển khai *trên* một reusable monorepo base. Base là lớp hạ tầng dùng chung, không chứa cứng các chức năng `problem`, `exam`, `submission`, `classroom`. Các con số hiệu năng, hạn mức và chính sách được đánh dấu **[Đề xuất]** cần chốt trước khi phát hành.

---

## 0. Hướng dẫn đọc và quy ước

- **FR-XXX-NN**: Functional Requirement — yêu cầu chức năng có thể kiểm thử.
- **BR-XXX**: Business Rule — quy tắc nghiệp vụ bắt buộc.
- **NFR-XXX**: Non-functional Requirement — yêu cầu phi chức năng.
- **AC-XXX**: Acceptance Criteria — tiêu chí nghiệm thu.
- **P0 — Foundation**: hạ tầng và tính năng dùng chung để hệ thống hoạt động.
- **P1 — MVP**: bắt buộc để học sinh học và làm bài, giáo viên đăng/giao đề, chấm và xem kết quả.
- **P2 — Nâng cao**: bổ sung gợi ý, mô phỏng, phân tích nâng cao, ngân hàng đề thông minh.
- **P3 — Mở rộng**: cộng đồng, AI, gamification và đa ngôn ngữ lập trình.
- **MUST**: bắt buộc; **SHOULD**: nên có; **MAY**: tùy chọn.
- Các mã ID ổn định khi đặc tả thay đổi; không tái sử dụng ID đã loại bỏ.

### 0.1. Tổng quan hệ thống

CodeLab Classroom kết hợp hai hình thức học:

1. **Luyện tập (Practice)**: học sinh chọn bài lẻ, đọc mô tả Markdown, viết Python bằng Monaco Editor, chạy thử, nộp bài, nhận trạng thái chấm và theo dõi tiến độ. Có thể cho phép nhiều lượt nộp và gợi ý từng cấp.
2. **Làm đề/thi (Exam)**: giáo viên ghép nhiều câu (trắc nghiệm và lập trình) thành một đề có thời gian, điểm, quy tắc làm bài, hạn nộp và phạm vi lớp; học sinh làm bài trong một phiên thi được hệ thống lưu trạng thái và tự kết thúc theo thời gian server.
3. **Quản trị học tập (Teacher)**: tạo/import bài từ `.md`, quản lý ngân hàng câu hỏi và test case, quản lý lớp, giao bài/đề, xem và xuất kết quả.

### 0.2. Giới hạn và điều không nằm trong MVP

- **Không** xây compiler/interpreter trực tiếp trong tiến trình Express; mã Python của học sinh chỉ chạy trong sandbox/judge cách ly.
- Không mặc định có AI tự viết code hoặc sửa hộ bài. Autocomplete cú pháp ≠ AI sinh đáp án.
- Không quảng cáo cơ chế chống gian lận tuyệt đối bằng cách chặn copy, chặn đổi tab hoặc khóa browser.
- Không có thanh toán, gói học phí, marketplace, cuộc thi toàn trường ở MVP.
- Không dùng frontend gọi thẳng bảng nghiệp vụ bằng khóa quản trị Supabase.
- Không bắt buộc có ứng dụng mobile native.

---

## 1. Mục tiêu, chỉ số thành công và đối tượng sử dụng

### 1.1. Mục tiêu

| ID | Mục tiêu | Cách xác minh |
|---|---|---|
| GOAL-01 | Giáo viên có thể đăng một bài mới mà không sửa source code | Import `.md` → nhập metadata/test case → Publish → xuất hiện trong kho bài |
| GOAL-02 | Học sinh giải bài Python qua trình duyệt | Mở đề → code → chạy ví dụ → nộp → có verdict |
| GOAL-03 | Giáo viên tạo đề kiểm tra từ ngân hàng câu hỏi | Chọn câu → cấu hình điểm/thời gian → giao lớp |
| GOAL-04 | Bài thi không mất dữ liệu khi refresh/mất mạng ngắn | Nháp được lưu server, khôi phục sau khi đăng nhập lại |
| GOAL-05 | Có thể tái sử dụng base cho sản phẩm khác | Các module nghiệp vụ phụ thuộc core qua contracts rõ ràng |
| GOAL-06 | Học sinh lớp 11 hiểu sai ở đâu thay vì chỉ nhận sai/đúng | Giao diện trả lỗi Python rõ ràng; gợi ý tùy chính sách bài |

### 1.2. Vai trò (RBAC)

| Vai trò | Quyền chính | Không được làm |
|---|---|---|
| Khách (`guest`) | Xem landing và nội dung công khai (nếu bật) | Nộp code, thi, xem dữ liệu riêng |
| Học sinh (`student`) | Xem bài được cấp, giải, nộp, thi, xem kết quả của mình | Xem hidden test, đáp án nội bộ, kết quả của người khác |
| Giáo viên (`teacher`) | Quản lý nội dung của mình, lớp được phân công, bài giao/đề thi, chấm và xem báo cáo lớp | Truy cập lớp không có quyền; chỉnh bài thi đã nộp của học sinh |
| Quản trị (`admin`) | Quản trị người dùng/quyền, danh mục, cấu hình hệ thống, audit | Không được tự ý xem bí mật xác thực; mọi thao tác nhạy cảm phải ghi audit |

**Một tài khoản có thể có nhiều vai trò**, nhưng màn hình và API phải kiểm tra **quyền trên tài nguyên cụ thể** (ví dụ giáo viên chỉ sửa lớp mình phụ trách), không chỉ kiểm tra chuỗi `role`.

### 1.3. Ma trận quyền tổng quát

| Tác vụ | Khách | Học sinh | Giáo viên | Admin |
|---|:---:|:---:|:---:|:---:|
| Xem bài công khai | ✓ | ✓ | ✓ | ✓ |
| Xem bài được giao riêng | — | Có quyền | Có quyền | Có quyền quản trị |
| Chạy thử / nộp bài | — | ✓ | Chạy thử nội bộ | Kiểm tra nội bộ |
| Xem hidden test/đáp án | — | — | Bài sở hữu/phân quyền | Có quyền kiểm duyệt |
| Tạo và xuất bản bài | — | — | ✓ | ✓ |
| Tạo đề và giao lớp | — | — | Lớp phụ trách | ✓ |
| Xem điểm từng học sinh | — | Bản thân | Lớp phụ trách | Theo phạm vi được phép |
| Quản trị tài khoản/vai trò | — | — | — | ✓ |
| Xem audit hệ thống | — | — | Nhật ký của mình | ✓ |

### 1.4. Thuật ngữ nghiệp vụ

- **Problem**: bài lập trình độc lập, có mô tả, test case, thời gian và thang chấm.
- **Question**: câu hỏi dùng trong đề thi (trắc nghiệm, lập trình; tự luận ngắn ở P2).
- **Exam**: bộ đề gồm nhiều câu hỏi với cấu hình điểm, thời gian, phạm vi và chính sách.
- **Assignment**: lượt giao một hoặc nhiều bài/đề cho một lớp hoặc học sinh.
- **Submission**: một lần gửi code/bài làm để được chấm.
- **Attempt**: một phiên làm đề của một học sinh với mốc thời gian, trạng thái, đáp án lưu tạm.
- **Test case mẫu**: đầu vào/đầu ra học sinh được phép xem.
- **Test case ẩn**: đầu vào/đầu ra lưu phía server, tuyệt đối không đưa xuống browser trước lúc được phép công bố.
- **Judge**: dịch vụ thực thi và đánh giá code Python trong sandbox.
- **Verdict**: kết quả chấm như Accepted, Wrong Answer, Runtime Error, Time Limit Exceeded.

---

## 2. Danh sách màn hình và điều hướng

| Screen ID | Route đề xuất | Mục đích | Vai trò | Giai đoạn |
|---|---|---|---|---|
| UI-01 | `/` | Landing / giới thiệu | Tất cả | P1 |
| UI-02 | `/login` | Đăng nhập bằng tài khoản được cấp | Khách | P0 |
| UI-03 | `/dashboard` | Tổng quan cá nhân | Đã đăng nhập | P1 |
| UI-04 | `/problems` | Kho bài, tìm kiếm, bộ lọc | Học sinh/GV | P1 |
| UI-05 | `/problems/[slug]` | Giải bài: Markdown + Monaco + kết quả | Học sinh/GV | P1 |
| UI-06 | `/submissions/[id]` | Chi tiết một lần nộp | Chủ bài/GV có quyền | P1 |
| UI-07 | `/exams` | Đề thi khả dụng | Học sinh/GV | P1 |
| UI-08 | `/exams/[id]/instructions` | Luật thi + xác nhận bắt đầu | Học sinh | P1 |
| UI-09 | `/exams/[id]/attempt/[attemptId]` | Phòng thi | Học sinh | P1 |
| UI-10 | `/exams/[id]/result/[attemptId]` | Kết quả theo chính sách | Học sinh/GV | P1 |
| UI-11 | `/assignments` | Danh sách bài được giao | Học sinh/GV | P1 |
| UI-12 | `/classrooms` | Lớp của tôi | Học sinh/GV | P1 |
| UI-13 | `/classrooms/[id]` | Thành viên, bài giao, kết quả | Có quyền | P1 |
| UI-14 | `/teacher/problems` | CRUD bài và bản nháp | Giáo viên | P1 |
| UI-15 | `/teacher/problems/new` | Markdown Studio + test cases | Giáo viên | P1 |
| UI-16 | `/teacher/exams` | Quản lý ngân hàng đề | Giáo viên | P1 |
| UI-17 | `/teacher/exams/new` | Đề thi builder | Giáo viên | P1 |
| UI-18 | `/teacher/reports` | Báo cáo học sinh/lớp | Giáo viên | P1 |
| UI-19 | `/profile`, `/settings` | Cá nhân/cài đặt | Đã đăng nhập | P0/P1 |
| UI-20 | `/admin/*` | Quản trị | Admin | P1 |
| UI-21 | `/visualizer/bubble-sort` | Mô phỏng sắp xếp | Học sinh | P2 |
| UI-22 | `/mistakes` | Sổ tay lỗi sai | Học sinh | P2 |
| UI-23 | `/teacher/question-bank` | Ngân hàng câu hỏi chi tiết | Giáo viên | P1 |
| UI-24 | `/notifications` | Thông báo | Đã đăng nhập | P2 |

**Quy tắc UI:** desktop nên dùng bố cục đề/code chia đôi, cho phép kéo thay đổi độ rộng; mobile chuyển thành tab **Đề bài / Code / Kết quả**; giao diện thi ưu tiên không xao nhãng; thao tác nộp cần xác nhận.

---

## 3. Yêu cầu chức năng chi tiết

Mỗi yêu cầu có mã, mức ưu tiên, hành vi mong đợi và một tiêu chí kiểm tra tối thiểu. Quy tắc nghiệp vụ liên quan nằm ở mục 4.

### 3.1. Xác thực, hồ sơ và phân quyền (AUTH)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-AUTH-01 | P0 | Quản trị viên cấp tên đăng nhập, mật khẩu và vai trò qua Supabase Auth cùng `profiles`; không có đăng ký công khai. | Chỉ tài khoản đã được cấp `profiles` mới dùng được API; đăng ký công khai bị tắt tại Supabase Auth. |
| FR-AUTH-02 | P0 | Đăng nhập bằng tên đăng nhập/mật khẩu; duy trì session qua cơ chế Supabase SSR phù hợp; hiển thị loading và lỗi sai thông tin. | Sau đăng nhập đến dashboard; logout xóa session. |
| FR-AUTH-03 | P0 | Quản trị viên đặt lại mật khẩu cho tài khoản được cấp; không có màn hình quên mật khẩu công khai. | Người dùng liên hệ quản trị viên khi mất quyền truy cập. |
| FR-AUTH-04 | P0 | Quản trị viên tạo một hồ sơ ứng dụng cùng UUID với Supabase Auth `user_id`, gắn vai trò trong database. | Tài khoản mới có profile, không có profile trùng ID; Auth user thiếu profile bị từ chối. |
| FR-AUTH-05 | P0 | Người dùng sửa tên, avatar, cài đặt theme, quyền riêng tư cơ bản; tên đăng nhập kỹ thuật chỉ do quản trị viên đổi. | Chỉ chủ tài khoản hoặc admin có quyền mới sửa được trường phù hợp. |
| FR-AUTH-06 | P0 | API Express kiểm tra JWT signature, issuer, audience, expiry; xác định principal; kiểm tra role và quyền theo tài nguyên. | Request thiếu/giả token trả 401; có token nhưng sai quyền trả 403. |
| FR-AUTH-07 | P0 | Admin gán/thu hồi vai trò, khóa/mở quyền truy cập ứng dụng; ghi audit trước và sau thay đổi. | Giáo viên không thể tự nâng quyền; thay đổi được phản ánh ở request tiếp theo theo chính sách phiên. |
| FR-AUTH-08 | P1 | Tài khoản học sinh tham gia nhiều lớp; giáo viên quản lý nhiều lớp; trang cá nhân hiển thị lớp, bài đã làm, kết quả gần nhất. | Danh sách chỉ xuất hiện nếu có quyền. |
| FR-AUTH-09 | P1 | Quản lý vòng đời tài khoản: kích hoạt, tạm khóa, yêu cầu xuất/xóa dữ liệu theo quy trình được duyệt; với tài khoản có bài thi cần chính sách giữ lịch sử. | Tài khoản bị khóa không thể thực hiện hành động nghiệp vụ, dữ liệu lưu theo chính sách. |

**Lưu ý:** `role` không được tin tưởng chỉ vì frontend gửi lên. Quyền giáo viên đối với `classroom_id`, `problem_id`, `exam_id` phải được xác minh bằng quan hệ sở hữu/phân công ở database.

### 3.2. Quản lý lớp và học sinh (CLASS)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-CLASS-01 | P1 | Giáo viên tạo lớp với tên, mã lớp, niên khóa, mô tả, trạng thái hoạt động; mã tham gia là ngẫu nhiên và có thể đổi. | Tạo lớp hợp lệ; không trùng mã tham gia đang dùng. |
| FR-CLASS-02 | P1 | Học sinh nhập mã hoặc nhận lời mời để tham gia lớp; hỗ trợ chế độ vào ngay hoặc chờ giáo viên duyệt. | Một học sinh không có hai membership active trùng lớp. |
| FR-CLASS-03 | P1 | Giáo viên xem danh sách thành viên, tìm kiếm, lọc, duyệt/từ chối, loại khỏi lớp; có ghi lý do nếu loại. | Chỉ giáo viên được phân quyền và admin thao tác. |
| FR-CLASS-04 | P1 | Lớp hiển thị feed bài giao, lịch sắp đến hạn, kết quả tổng quan và thông báo. | Học sinh chỉ thấy nội dung lớp mình tham gia. |
| FR-CLASS-05 | P1 | Giáo viên tạo/đổi thông tin lớp, lưu trữ lớp đã kết thúc; không xóa cứng lớp có lịch sử điểm. | Khi archive, vẫn truy xuất được báo cáo lịch sử đúng quyền. |
| FR-CLASS-06 | P2 | Hỗ trợ nhiều giáo viên một lớp với phân quyền owner/teacher/assistant. | Assistant không tự chuyển quyền owner. |
| FR-CLASS-07 | P2 | Cho phép import học sinh từ CSV có validate và báo dòng lỗi; không tự tạo mật khẩu hàng loạt không an toàn. | File sai không tạo dữ liệu nửa chừng ngoài chính sách import. |

### 3.3. Danh mục và kho bài luyện tập (CATALOG)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-CAT-01 | P1 | Trang kho bài có tìm kiếm theo tên/từ khóa, filter chủ đề, mức khó, trạng thái đã giải/chưa giải, người tạo; sort mới nhất, độ khó, tên. | Kết quả phân trang, filter có thể kết hợp, thay đổi URL query để chia sẻ. |
| FR-CAT-02 | P1 | Bài có trường: mã/slug, tiêu đề, mô tả Markdown, độ khó, tags, chủ đề, ngôn ngữ, trạng thái, tác giả, phiên bản, giới hạn runtime/memory. | Không publish bài thiếu tiêu đề, mô tả, ngôn ngữ và thông tin chấm tối thiểu. |
| FR-CAT-03 | P1 | Phân loại bài theo chương/lộ trình học; ví dụ Python cơ bản → hàm → tìm kiếm → Bubble Sort → kết hợp. | Bài có thể thuộc nhiều tag, một hoặc nhiều collection. |
| FR-CAT-04 | P1 | Mỗi bài có trạng thái `draft`, `published`, `archived`; giáo viên xem draft của mình; học sinh chỉ thấy published có quyền truy cập. | Truy cập trực tiếp URL draft trái quyền bị chặn cả API. |
| FR-CAT-05 | P1 | Trang chi tiết hiển thị đề Markdown, ví dụ đầu vào/đầu ra, chú giải, ràng buộc, ghi chú, hướng dẫn nộp; có phiên bản nội dung. | Render được tiêu đề, danh sách, bảng, code fence, ảnh hợp lệ và tiếng Việt. |
| FR-CAT-06 | P1 | Bài được phép đặt public, unlisted hoặc classroom-only theo chính sách. | Không thể mở nội dung private bằng URL đã đoán được. |
| FR-CAT-07 | P2 | Bộ sưu tập/series (ví dụ 20 bài Bubble Sort) với thứ tự, mức hoàn thành. | Tiến độ theo series không làm sai tiến độ chung. |
| FR-CAT-08 | P2 | Học sinh đánh dấu lưu bài để học sau; bookmark có thể bỏ. | Refresh vẫn thấy trạng thái bookmark. |

### 3.4. Markdown Studio và tài liệu học tập (MD)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-MD-01 | P1 | Giáo viên tải lên `.md` hoặc `.markdown` (UTF-8), hoặc dán Markdown/soạn trực tiếp; hiển thị tên file, kích thước, lỗi encoding. | Nội dung hợp lệ được đưa vào editor; file quá hạn mức báo lỗi. |
| FR-MD-02 | P1 | Editor có chế độ Source / Preview / Split; preview cập nhật sau chỉnh sửa; hiển thị theo Markdown hỗ trợ GFM. | Heading, bullet, table, fenced Python code, bold, links hoạt động. |
| FR-MD-03 | P1 | Giữ nguyên mã nguồn Markdown để có thể xuất/download `.md` khi cần; metadata lưu riêng trong DB hoặc front matter được parse an toàn. | Import → lưu → export không mất phần nội dung chính; round-trip được kiểm thử. |
| FR-MD-04 | P1 | Hỗ trợ front matter có whitelist trường: `title`, `slug`, `difficulty`, `tags`, `topic`, `language`, `visibility` (tùy chọn); validate, không execute script từ YAML. | Trường sai được báo, không ghi đè quyền sở hữu hay security fields. |
| FR-MD-05 | P1 | Upload ảnh đính kèm qua Supabase Storage; sinh đường dẫn có quyền truy cập phù hợp; khi xóa/chuyển nội dung phải xét ảnh đang được tham chiếu. | Ảnh hiển thị trong preview và trang public/riêng theo đúng access policy. |
| FR-MD-06 | P1 | Render Markdown an toàn: không thực thi HTML/JS tùy ý; link external an toàn; giới hạn iframe/media; sanitize nội dung và URL. | Payload XSS kiểm thử không chạy trong preview lẫn trang bài. |
| FR-MD-07 | P1 | Tự lưu bản nháp nội dung theo trạng thái và có cảnh báo khi thoát nếu chưa lưu; xử lý conflict phiên bản. | Không ghi đè âm thầm bản mới hơn bởi tab cũ. |
| FR-MD-08 | P1 | Publish/unpublish, xem trước bản public, kiểm tra bắt buộc trước khi publish; chỉnh nội dung bản published tạo revision. | Có thể quay lại revision trước; bài thi đang chạy dùng snapshot không thay đổi. |
| FR-MD-09 | P1 | In nội dung theo bố cục print-friendly (ẩn sidebar/toolbar); người dùng có thể in/lưu PDF bằng trình duyệt. | Bản in không bị cắt code block khó đọc; không lộ hidden test. |
| FR-MD-10 | P2 | Template Markdown: đề thuật toán, bài thực hành, trắc nghiệm, giáo án; chèn snippet bằng một click. | Giáo viên tạo bài mới từ template, không ảnh hưởng template gốc. |
| FR-MD-11 | P2 | Import nhiều `.md` trong một đợt, có màn preview danh sách và báo cáo lỗi từng file. | File lỗi không làm mất nội dung các file hợp lệ. |
| FR-MD-12 | P2 | Tùy chọn công thức toán LaTeX và sơ đồ Mermaid ở chế độ render an toàn. | Không thực thi script từ biểu đồ/công thức do người dùng nhập. |

**Ví dụ định dạng `.md` đề xuất:**

````markdown
---
title: "Sắp xếp điểm kiểm tra"
slug: "sap-xep-diem-kiem-tra"
difficulty: "easy"
topic: "bubble-sort"
tags: ["python", "ham", "sap-xep"]
language: "python"
visibility: "classroom"
---

# Sắp xếp điểm kiểm tra

Cho danh sách điểm `ds`. Viết hàm `sap_xep_tang(ds)` sử dụng Bubble Sort.

## Yêu cầu
- Có `def`, tham số và `return`.
- In kết quả bằng `print()`.
- Không dùng `break`, `sort()` hoặc `sorted()`.

## Ví dụ
```python
print(sap_xep_tang([8, 5, 9, 6, 7]))
```

Kết quả: `[5, 6, 7, 8, 9]`
````

> Ghi chú triển khai: trong thực tế, khi đặt một khối Markdown chứa fenced code block bên trong tài liệu thì nên chọn delimiter dài hơn để tránh kết thúc khối sớm; ví dụ trên minh họa **nội dung logic** file `.md`. Đáp án chuẩn và hidden test case **không** được đặt vào front matter hoặc phần Markdown gửi cho học sinh.

### 3.5. Soạn bài lập trình và test case (AUTHOR)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-AUTHOR-01 | P1 | Giáo viên tạo bài từ Markdown, đặt kiểu bài `coding`, ngôn ngữ Python 3, độ khó, ràng buộc, starter code và template gọi hàm. | Bài tạo thành draft và có thể preview. |
| FR-AUTHOR-02 | P1 | Cấu hình kiểu input/output: **stdin/stdout** hoặc **function-call adapter**. Chỉ một chuẩn chấm được chọn cho một phiên bản bài. | Judge chuẩn hóa cách gọi, tránh phụ thuộc việc `print()` khi mục tiêu là `return`. |
| FR-AUTHOR-03 | P1 | Tạo/sửa/xóa test case mẫu và test case ẩn; nhập input, expected output, trọng số, time/memory limit; validate định dạng. | Hidden test không được trả từ API học sinh. |
| FR-AUTHOR-04 | P1 | Nhập đáp án mẫu và giải thích (private); nút chạy kiểm tra đáp án mẫu với toàn bộ test case trước publish. | Không cho publish bài chưa có một test case hợp lệ và chưa qua kiểm tra cấu hình judge. |
| FR-AUTHOR-05 | P1 | Bật/tắt và chỉnh nội dung 3 cấp gợi ý theo bài; điều kiện mở gợi ý do giáo viên cấu hình. | Học sinh chỉ nhận cấp gợi ý được phép. |
| FR-AUTHOR-06 | P1 | Clone bài để tạo biến thể, giữ attribution và tạo ID mới; không nhân bản lịch sử submission. | Bài clone sửa độc lập; bài gốc không đổi. |
| FR-AUTHOR-07 | P1 | Phân quyền người tạo/biên tập; chỉ người sở hữu, người được cộng tác hoặc admin mới sửa. | API update/delete bị từ chối với giáo viên không có quyền. |
| FR-AUTHOR-08 | P2 | Lịch sử phiên bản: xem diff, khôi phục version, ghi người sửa và thời điểm; khóa phiên bản của bài đang nằm trong bài thi đã mở. | Kết quả cũ luôn truy xuất được nội dung đúng version khi nộp. |
| FR-AUTHOR-09 | P2 | Quy trình duyệt bài (draft → review → published) khi có nhiều giáo viên. | Người không được duyệt không thể publish bài thuộc quy trình review. |

### 3.6. Làm bài code với Monaco Editor (PRACTICE)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-PRAC-01 | P1 | Trang luyện gồm đề bài, trình soạn Python, vùng console/kết quả; desktop cho phép resize split pane, mobile chuyển tab. | Không mất code khi đổi tab Đề/Code/Kết quả. |
| FR-PRAC-02 | P1 | Monaco Editor tô cú pháp Python, đánh số dòng, auto-indent, auto-closing-brackets, autocomplete từ khóa/snippet cơ bản; bật tắt theo setting. | Gõ `def`, `for`, `print` được đề xuất snippet trong chế độ cho phép. |
| FR-PRAC-03 | P1 | Học sinh nhập code, chọn reset về starter code; reset phải có xác nhận nếu code đã thay đổi. | Không vô tình xóa code chưa được lưu. |
| FR-PRAC-04 | P1 | Auto-save nháp theo `user_id + problem_id + problem_version`; debounce [Đề xuất: 2–5 giây], lưu lại khi đổi trang. | Reload/đăng nhập lại phục hồi nháp gần nhất; hiển thị saved/pending/failed. |
| FR-PRAC-05 | P1 | Nút **Chạy thử** gửi code và input cho judge để chạy test mẫu hoặc custom input được phép; không cập nhật điểm chính thức. | Có verdict/output/error cho đúng yêu cầu; giới hạn tốc độ chống lạm dụng. |
| FR-PRAC-06 | P1 | Nút **Nộp bài** tạo immutable submission snapshot (code, version, thời gian, trạng thái pending); judge chấm hidden test và lưu kết quả. | Double-click/retry mạng không tạo hai lần nộp trùng do idempotency key. |
| FR-PRAC-07 | P1 | Kết quả chấm hiển thị verdict, số test pass, thời gian chạy, memory khi có; stdout/stderr được lọc/giới hạn; lỗi Python có dòng lỗi. | Học sinh thấy lỗi của chính mình; không lộ hidden input/expected nếu policy cấm. |
| FR-PRAC-08 | P1 | Hiển thị lịch sử nộp theo thời gian: mã phiên bản, trạng thái, tóm tắt, code đã nộp; giáo viên được xem nếu thuộc phạm vi quản lý. | Học sinh không xem lịch sử người khác bằng sửa submission ID. |
| FR-PRAC-09 | P1 | Mỗi bài ghi tiến độ Not Started / In Progress / Solved; Solved khi đạt ngưỡng accepted được cấu hình, không phải chỉ chạy ví dụ thành công. | Dashboard phản ánh đúng lượt nộp cuối và bài đã giải. |
| FR-PRAC-10 | P1 | Khi API/judge chưa sẵn sàng, thông báo trạng thái pending/service unavailable và cho retry; không báo pass giả. | Submission pending còn lưu và được xử lý lại an toàn nếu worker khôi phục. |
| FR-PRAC-11 | P2 | So sánh diff giữa hai bản code của học sinh; lưu ghi chú cá nhân cho bài. | Không làm thay đổi submission đã chấm. |
| FR-PRAC-12 | P2 | Cho phép bật chế độ học hướng dẫn: xem trước các bước giải hoặc ví dụ trace; ghi lại lượt sử dụng gợi ý. | Khi thi, chế độ này bị tắt theo cấu hình exam. |

**Giao diện kết quả chấm chuẩn hóa:**

| Verdict | Ý nghĩa đối với học sinh | Thông điệp gợi ý |
|---|---|---|
| `PENDING` / `RUNNING` | Đang chờ/chạy chấm | Chưa có kết quả; đừng nộp lặp lại |
| `ACCEPTED` | Đạt tiêu chí kiểm thử | Bài đúng, hiển thị điểm/độ chính xác |
| `WRONG_ANSWER` | Sai ít nhất một test | Kiểm tra điều kiện biên, thứ tự kết quả và định dạng |
| `COMPILE_ERROR` | Lỗi phân tích cú pháp/biên dịch | Hiển thị dòng và lỗi Python liên quan |
| `RUNTIME_ERROR` | Lỗi khi thực thi | Hiển thị loại lỗi và traceback đã rút gọn |
| `TIME_LIMIT_EXCEEDED` | Vượt thời gian cho phép | Kiểm tra vòng lặp/độ phức tạp |
| `MEMORY_LIMIT_EXCEEDED` | Vượt bộ nhớ cho phép | Kiểm tra danh sách, cấp phát bộ nhớ |
| `INTERNAL_ERROR` | Hệ thống chấm gặp lỗi | Không trừ điểm do hạ tầng; cho phép chấm lại |

### 3.7. Dịch vụ chấm code an toàn (JUDGE)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-JUDGE-01 | P1 | API tạo job chấm và chuyển đến worker sandbox; không chạy user code trong main Express process. | Có kiến trúc request → queue/job → sandbox → kết quả. |
| FR-JUDGE-02 | P1 | Mỗi lần chạy thực thi với giới hạn CPU, bộ nhớ, thời gian, số process, kích thước output; không cấp network và đặc quyền không cần thiết. | Code cố truy cập network/file hệ thống không vượt được ranh giới sandbox theo threat model. |
| FR-JUDGE-03 | P1 | Judge hỗ trợ chấm stdin/stdout và function-call adapter; định nghĩa rõ cách so output (trim newline, whitespace hay so chính xác). | Test chấm đúng với input/output mẫu đã được giáo viên xác nhận. |
| FR-JUDGE-04 | P1 | Code và test case có snapshot theo revision; results lưu test passed/total và điểm; chỉ gửi phần được phép cho học sinh. | Sửa bài sau này không tự thay điểm của submission lịch sử. |
| FR-JUDGE-05 | P1 | Rate-limit run/test/submit theo học sinh và bài, có quota tổng; worker job có retry giới hạn và idempotency. | Không tạo job vô hạn khi spam và không chấm trùng do retry. |
| FR-JUDGE-06 | P1 | Mọi job có timeout và trạng thái terminal; theo dõi sự cố judge và phân biệt lỗi code với lỗi hạ tầng. | Worker chết không để submission RUNNING vĩnh viễn. |
| FR-JUDGE-07 | P1 | Chính sách log: lưu metadata vận hành, cắt bớt stdout/stderr, không ghi token/secret của người dùng, không công khai hidden test. | Log kiểm thử không lộ test bí mật và thông tin nhạy cảm. |
| FR-JUDGE-08 | P2 | Giáo viên có thể yêu cầu rejudge một nhóm submission khi sửa test case có kiểm soát; phải giữ lịch sử điểm và lý do. | Không ghi đè điểm cũ im lặng. |

**Bắt buộc khi triển khai:** chọn runtime sandbox đáng tin cậy và tiến hành security review thực tế. Docker/container đơn lẻ **không tự động** đồng nghĩa đã có môi trường chạy code không tin cậy đủ an toàn. Thiết kế này là yêu cầu bảo mật, không phải cam kết sandbox đã tồn tại.

### 3.8. Ngân hàng câu hỏi & tạo đề thi (QUESTION/EXAM AUTHORING)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-QB-01 | P1 | Tạo câu hỏi `single_choice` và `multiple_choice`: nội dung Markdown, đáp án, giải thích riêng, số điểm, độ khó, tags. | Không lưu câu trắc nghiệm không có đáp án hợp lệ. |
| FR-QB-02 | P1 | Dùng lại problem lập trình như câu hỏi `coding` trong đề, nhưng chụp phiên bản/score rule khi phát hành. | Thay đổi problem gốc không làm thay đề đã mở. |
| FR-QB-03 | P1 | Xem trước câu hỏi như học sinh, tách rõ phần public/answer. | Không hiển thị đáp án chính xác trong preview cho role student. |
| FR-QB-04 | P1 | Tạo exam với tiêu đề, mô tả, thời lượng, số lần thi, thời gian mở/đóng, lớp được giao, mật khẩu vào thi (tùy chọn), chính sách xem đáp án. | Validation chặn exam mở/đóng sai hoặc không có câu. |
| FR-QB-05 | P1 | Exam builder thêm/xóa/sắp thứ tự câu, chọn điểm/câu, tổng điểm; hỗ trợ câu trắc nghiệm + code cùng đề. | Tổng trọng số hợp lệ; preview điểm tối đa. |
| FR-QB-06 | P1 | Chọn quy tắc random: đảo thứ tự câu, đảo đáp án của các câu cho phép, hoặc giữ cố định; random seed gắn với attempt. | Reload giữ nguyên thứ tự của attempt đang thi. |
| FR-QB-07 | P1 | Exam lifecycle: draft → scheduled → published/open → closed → archived; chỉ teacher có quyền được chuyển trạng thái. | Không thay trực tiếp đáp án, điểm, cấu hình thời lượng của đề đang có attempt; phải tạo revision. |
| FR-QB-08 | P1 | Cấu hình xem kết quả: ngay khi nộp / sau khi đóng đề / chỉ giáo viên; cấu hình hiện đúng/sai, giải thích và code mẫu độc lập. | Học sinh không đọc được đáp án trước thời điểm chính sách cho phép, kể cả qua API. |
| FR-QB-09 | P1 | Chọn chiến lược nhận điểm code: đúng toàn bộ hoặc partial credit theo test case/nhóm test; làm tròn điểm thống nhất. | Điểm mỗi câu và tổng điểm tái tính được từ snapshot cấu hình. |
| FR-QB-10 | P1 | Nút preview và kiểm tra tính hợp lệ trước khi publish; cảnh báo câu thiếu đáp án/test case, dữ liệu điểm sai. | Exam không hợp lệ không thể mở cho học sinh. |
| FR-QB-11 | P2 | Sinh đề từ ngân hàng theo ma trận: chủ đề x mức khó x số câu; kiểm tra đủ nguồn và không lặp câu. | Thiếu câu phải báo rõ, không âm thầm thay mức khó. |
| FR-QB-12 | P2 | Tạo nhiều mã đề từ cùng cấu hình, giữ mapping answer theo từng attempt. | Chấm đúng dù đảo thứ tự câu/đáp án. |
| FR-QB-13 | P2 | Cho phép `short_answer` với tiêu chí và quy trình chấm thủ công hoặc tự chấm có giới hạn. | Câu chưa chấm được báo Pending Manual Grading, không tự coi 0 điểm cuối. |

### 3.9. Phòng thi và làm đề (EXAM ATTEMPT)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-EXAM-01 | P1 | Học sinh chỉ bắt đầu đề khi đã đăng nhập, thuộc phạm vi được giao, trong giờ mở, chưa vượt số lần thi; hiển thị hướng dẫn trước khi vào. | Đổi URL/API trực tiếp không bỏ qua giới hạn. |
| FR-EXAM-02 | P1 | Bắt đầu attempt trên server, ghi `started_at`, `ends_at`, `status`, `exam_revision_id`, random seed, chính sách có hiệu lực. | Client sửa đồng hồ không kéo dài thời gian thi. |
| FR-EXAM-03 | P1 | Giao diện thi hiển thị câu, điều hướng câu, trạng thái đã làm/chưa làm/đánh dấu xem lại, tiến độ và thời gian còn lại. | Reload không mất câu được đánh dấu/đáp án. |
| FR-EXAM-04 | P1 | Trắc nghiệm lưu lựa chọn theo `question_instance_id`; hỗ trợ chọn một/nhiều, sửa trước khi nộp; lưu tự động vào server. | Trở lại câu thấy lựa chọn cũ; không lưu nhầm sang câu đã đảo thứ tự. |
| FR-EXAM-05 | P1 | Câu code dùng Monaco trong chế độ thi; điều khiển autocomplete, hint, run test, starter code theo cấu hình exam. | Khi exam tắt hint, gọi API gợi ý trái phép cũng bị từ chối. |
| FR-EXAM-06 | P1 | Auto-save mỗi thay đổi có debounce và khi chuyển câu; hiển thị last saved; có retry khi mạng chập chờn và cảnh báo nháp chưa đồng bộ. | Sau reconnect tải được bản lưu server gần nhất; không làm mất bài đã nhận thành công. |
| FR-EXAM-07 | P1 | Thời gian còn lại được tính bằng `ends_at - server_now`, trình duyệt chỉ hiển thị; server từ chối thay đổi sau hạn. | Thử đổi clock máy hoặc request trễ không vượt được hạn thi. |
| FR-EXAM-08 | P1 | Khi bấm nộp, hiển thị xác nhận, tổng số câu chưa trả lời, gửi lệnh finalize idempotent; khóa chỉnh sửa sau finalize. | Nhấn nộp hai lần vẫn chỉ có một kết quả cuối. |
| FR-EXAM-09 | P1 | Hết hạn hoặc đề đóng: server tự đóng attempt/khóa ghi; chấm snapshot trả lời cuối cùng đã lưu; phân biệt autosubmit và nộp tay. | Không thể tiếp tục sửa sau hết giờ kể cả disconnect. |
| FR-EXAM-10 | P1 | Mất mạng: hiển thị cảnh báo, vẫn cho sửa bản local tạm (không bảo đảm được nhận sau hạn), cố đồng bộ khi mạng lại trong thời hạn. | Không hứa lưu thành công nếu server chưa xác nhận; mọi bản ghi sau hạn bị từ chối. |
| FR-EXAM-11 | P1 | Chấm trắc nghiệm tự động; câu code tạo judge job; tổng điểm có trạng thái provisional/pending/final tùy các job. | Không hiển thị kết quả final khi còn câu code chưa chấm mà không có cảnh báo. |
| FR-EXAM-12 | P1 | Trả kết quả theo chính sách: tổng điểm, điểm mỗi câu, đúng/sai, giải thích, code mẫu; không trả đáp án trước khi được mở. | API result tuân thủ disclosure policy. |
| FR-EXAM-13 | P1 | Có trang xem lại attempt sau thi: timeline, câu trả lời đã nộp, điểm, thời gian; chỉ khi chính sách cho phép. | Không làm thay đổi bản ghi attempt gốc. |
| FR-EXAM-14 | P2 | Ghi sự kiện rời tab, mất focus, reconnect, thay đổi thiết bị trong audit của attempt **nếu được thông báo và cho phép**; sự kiện chỉ là tín hiệu, không phải kết luận gian lận. | Không tự trừ điểm dựa riêng vào browser focus. |
| FR-EXAM-15 | P2 | Cho phép gia hạn thời gian riêng cho học sinh có nhu cầu hỗ trợ, chỉ giáo viên có quyền; audit đầy đủ. | `ends_at` thay đổi có log actor, lý do, giá trị trước/sau. |

### 3.10. Giao bài và lịch học (ASSIGNMENT)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-ASG-01 | P1 | Giáo viên tạo assignment gồm bài luyện/đề thi, lớp nhận, ngày mở, hạn nộp, ghi chú và mức độ ưu tiên. | Không giao cho lớp không có quyền quản lý. |
| FR-ASG-02 | P1 | Học sinh xem danh sách được giao: chưa làm/đang làm/hoàn thành/quá hạn; lọc theo lớp và hạn. | Assignment chưa đến ngày mở không lộ nội dung riêng nếu cấu hình ẩn. |
| FR-ASG-03 | P1 | Cấu hình làm trễ cho bài luyện: cấm, cho nộp có nhãn late hoặc có penalty; đề thi áp dụng chính sách thi riêng. | Nhãn quá hạn và điểm khớp chính sách snapshot. |
| FR-ASG-04 | P1 | Với bài luyện, giáo viên cấu hình số lượt nộp và quy tắc chọn điểm (cao nhất/lần cuối/lần đầu). | Điểm assignment tính đúng từ các submission đủ điều kiện. |
| FR-ASG-05 | P1 | Giáo viên xem progress theo lớp, sinh viên, bài; có filter chưa nộp/nộp trễ/chưa đạt. | Có thể xác định học sinh nào chưa hoàn thành từng bài. |
| FR-ASG-06 | P2 | Nhắc hạn nộp qua thông báo trong web và email nếu bật; user có tùy chọn nhận. | Không gửi lặp không cần thiết; notification có idempotency. |
| FR-ASG-07 | P2 | Cho phép ngoại lệ riêng (gia hạn, mở thêm lượt) có lý do/audit. | Ngoại lệ chỉ áp dụng học sinh được chọn. |

### 3.11. Gợi ý từng cấp và học theo logic (HINT)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-HINT-01 | P2 | Mỗi problem có 0–3 cấp gợi ý: (1) hướng tư duy, (2) thuật toán, (3) khung code thiếu phần xử lý; teacher soạn trước. | Không hiển thị toàn bộ lời giải ở cấp 1/2. |
| FR-HINT-02 | P2 | Học sinh mở cấp theo thứ tự, có ghi nhận số lần/cấp đã mở; tùy chọn yêu cầu thử nộp/chờ trước khi mở cấp tiếp. | Không gọi trực tiếp API cấp 3 khi chưa đủ điều kiện. |
| FR-HINT-03 | P2 | Có thể đặt penalty gợi ý trong chế độ luyện có điểm; mặc định không phạt trong luyện tự do. | Nếu bật penalty, UI hiển thị quy tắc trước khi mở gợi ý. |
| FR-HINT-04 | P2 | Học sinh chọn “Tôi chưa hiểu” để đọc giải thích ngắn về `for`, `range`, `i`, `j`, `tam`, `return` theo bài. | Nội dung gắn với bài và trình độ, không làm thay code. |
| FR-HINT-05 | P3 | AI gợi ý tùy chọn, chỉ khi giáo viên cho phép; ưu tiên giải thích lỗi, không tự xuất trọn đáp án và phải gắn nhãn AI. | Có cơ chế rate limit, bảo vệ dữ liệu và quản lý chi phí. |

### 3.12. Mô phỏng thuật toán (VISUALIZER)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-VIS-01 | P2 | Bubble Sort Visualizer nhận danh sách số dài [Đề xuất: 2–15] phần tử, hiển thị cặp `a[j]`, `a[j+1]`, biến `i/j/tam`, so sánh/hoán đổi. | Người dùng nhìn được từng bước mà kết quả cuối đúng Bubble Sort. |
| FR-VIS-02 | P2 | Điều khiển Play/Pause/Next/Previous/Reset, tốc độ 0.5x/1x/2x; highlight dòng code tương ứng. | Previous khôi phục trạng thái trước, không chỉ đảo hiệu ứng UI. |
| FR-VIS-03 | P2 | Cho học sinh thử chọn điều kiện tăng/giảm, xem số phép so sánh/hoán đổi. | Kết quả mô phỏng khớp thuật toán tham chiếu. |
| FR-VIS-04 | P2 | Tìm kiếm tuần tự Visualizer: giá trị đang xét, index hiện tại, kết quả đầu tiên/tất cả theo bài. | Có trường hợp không tìm thấy. |
| FR-VIS-05 | P3 | Kết nối trace từ bài làm của học sinh nếu có công cụ instrumentation phù hợp; chỉ hỗ trợ tập thuật toán giới hạn. | Không tuyên bố mô phỏng tùy ý code Python nếu chưa có trace engine. |

### 3.13. Sổ tay lỗi sai, tiến độ và báo cáo (ANALYTICS)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-ANA-01 | P1 | Dashboard học sinh: bài đã làm/đã giải, số lần nộp, đề đã thi, điểm gần nhất, bài đang được giao. | Dữ liệu phản ánh DB, không hardcode. |
| FR-ANA-02 | P1 | Dashboard giáo viên: số học sinh trong lớp, tỷ lệ hoàn thành assignment, điểm trung bình, số bài nộp trễ, top chủ đề khó. | Chỉ tính dữ liệu từ các lớp có quyền. |
| FR-ANA-03 | P1 | Bảng kết quả theo exam: học sinh, started/submitted time, trạng thái, điểm, các câu chưa chấm; filter/sort/pagination. | Tổng điểm khớp chi tiết theo câu và grading version. |
| FR-ANA-04 | P1 | Export CSV/XLSX kết quả được phân quyền, có thời gian xuất và bộ lọc; chống CSV formula injection khi xuất dữ liệu người dùng nhập. | File xuất đúng tập dữ liệu đang được phép truy cập. |
| FR-ANA-05 | P2 | Sổ tay lỗi sai: nhóm lỗi từ Python runtime/compile và test results vào `syntax`, `index`, `return`, `condition`, `loop`, `output-format`, `unknown` theo rule rõ. | Có thể sửa/ẩn nhãn sai; không coi phân loại heuristic là sự thật tuyệt đối. |
| FR-ANA-06 | P2 | Học sinh xem bài từng sai, ví dụ lỗi, lần sửa và bài luyện đề xuất theo chủ đề. | Chỉ có lỗi của bản thân; không trộn lỗi các tài khoản. |
| FR-ANA-07 | P2 | Biểu đồ tiến bộ theo tuần/chủ đề, tỷ lệ giải đúng, thời gian làm; có giải thích cách tính. | Dữ liệu trống hiển thị empty state, không vẽ số giả. |
| FR-ANA-08 | P2 | Báo cáo thống kê câu hỏi: tỷ lệ đúng/sai, độ phân hóa, câu nhiều lỗi; hỗ trợ giáo viên đánh giá chất lượng đề. | Chỉ tính trên attempt đủ điều kiện, tránh đếm double retry. |
| FR-ANA-09 | P3 | Gợi ý lộ trình học cá nhân theo kỹ năng còn yếu và bài đã làm, ưu tiên rule-based trước khi dùng AI. | Học sinh xem được lý do tại sao bài được gợi ý. |

### 3.14. Thông báo, trao đổi và hỗ trợ (COMM)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-COM-01 | P1 | Hiển thị thông báo hệ thống quan trọng trong UI: lỗi lưu bài, bài đã chấm, bài thi đóng, dữ liệu chưa đồng bộ. | Thông báo phản ánh trạng thái thực từ server. |
| FR-COM-02 | P2 | Notification center cho bài giao mới, thời gian sắp hết, điểm được công bố; đánh dấu đã đọc. | Không gửi dữ liệu lớp khác. |
| FR-COM-03 | P2 | Giáo viên đăng thông báo trong lớp; học sinh xem, đánh dấu đã đọc. | Chỉ thành viên lớp xem được. |
| FR-COM-04 | P2 | Bình luận/hỏi đáp dưới bài theo chế độ giáo viên bật; có kiểm duyệt và ẩn câu chứa lời giải trực tiếp khi cần. | Học sinh không thể truy cập nội dung đã được moderator ẩn. |
| FR-COM-05 | P2 | Báo lỗi đề: học sinh gửi mô tả lỗi/ảnh; giáo viên quản lý ticket trạng thái Open/Resolved. | Có lịch sử người xử lý và thời gian. |

### 3.15. Quản trị hệ thống, vận hành và audit (ADMIN)

| ID | Ưu tiên | Đặc tả chi tiết | Điều kiện nghiệm thu |
|---|---|---|---|
| FR-ADM-01 | P0 | Admin xem user, role, trạng thái, reset quyền ứng dụng theo quy trình; không hiển thị mật khẩu/token bí mật. | Mọi action cập nhật role/status có audit. |
| FR-ADM-02 | P1 | Quản lý taxonomy (môn, chủ đề, mức độ, tags), settings cấp hệ thống và feature flags. | Bài cũ vẫn hiển thị khi taxonomy đổi tên. |
| FR-ADM-03 | P1 | Audit log cho publish, sửa đề, đổi deadline, quyền, điểm, rejudge, export; lưu actor, resource, action, timestamp, requestId. | Truy vấn audit được theo actor/resource/date. |
| FR-ADM-04 | P1 | Quản lý file upload: loại file/size/quota, quyền xem, orphan cleanup có kiểm soát. | Không tải được file private khi không có quyền. |
| FR-ADM-05 | P1 | Trang vận hành hiển thị health/readiness API, trạng thái judge, queue, lỗi gần đây (không công khai cho student). | Sự cố judge dễ phát hiện, không lộ thông tin nội bộ. |
| FR-ADM-06 | P2 | Cho phép backup/export metadata hệ thống theo chính sách, tài liệu khôi phục disaster recovery. | Có diễn tập khôi phục trên môi trường test. |
| FR-ADM-07 | P2 | Chính sách retention và xóa/anonymize dữ liệu học sinh, bài thi, bản nháp, log theo yêu cầu hợp lệ. | Không xóa nhầm điểm đang cần lưu hồ sơ mà không qua quy trình. |

---

## 4. Quy tắc nghiệp vụ bắt buộc

| ID | Quy tắc | Hệ quả triển khai |
|---|---|---|
| BR-001 | Mỗi bản ghi nghiệp vụ có ID ổn định, `created_at`, `updated_at` khi phù hợp; mọi mốc thời gian DB dùng UTC. | UI hiển thị theo timezone người dùng, mặc định Asia/Ho_Chi_Minh khi không đặt. |
| BR-002 | Một lần nộp code là snapshot bất biến của code, problem revision và cấu hình chấm. | Không cập nhật mã nguồn của submission cũ khi học sinh tiếp tục gõ. |
| BR-003 | Học sinh không thể đọc đáp án chuẩn, hidden test và chi tiết chấm chưa được phép công bố. | Mọi API phải kiểm tra quyền; không chỉ ẩn tab giao diện. |
| BR-004 | Thời gian thi và hạn nộp do server quyết định. | Client timer chỉ hiển thị; mọi ghi sau `ends_at` bị từ chối. |
| BR-005 | Tại một thời điểm, một học sinh chỉ có tối đa một attempt `in_progress` cho một đề nếu policy không cho song song. | Ràng buộc DB/transaction để tránh double-start. |
| BR-006 | Thi có số lần làm; số attempt hợp lệ là số lần được server cho phép bắt đầu, không phải số lượt tải trang. | Refresh/reconnect không tính thêm attempt. |
| BR-007 | Nộp bài và kết thúc attempt là idempotent. | Retry do mạng không tạo bản ghi trùng/nhân đôi điểm. |
| BR-008 | Hạn nộp khi mất mạng: chỉ dữ liệu đã được server xác nhận nhận **trước** hết hạn được tính, trừ khi giáo viên cấp ngoại lệ. | Thông báo rõ chưa đồng bộ; không hứa được nộp offline sau hạn. |
| BR-009 | Học sinh có thể hoàn thành bài luyện nhiều lần tùy chính sách, nhưng điểm assignment dựa trên cách chọn được cấu hình (best/latest/first). | Không dùng số lần nộp để suy luận điểm trực tiếp. |
| BR-010 | Sửa nội dung đề đang mở phải tạo revision; attempt hiện tại tiếp tục theo revision đã được gán. | Không đổi đề trong khi học sinh đang thi. |
| BR-011 | `published` không đồng nghĩa `public`: còn có `visibility` và assignment/class membership. | Kiểm tra quyền cả khi list và khi detail. |
| BR-012 | Giáo viên chỉ quản lý lớp/bài có quan hệ được cấp phép, bất kể biết ID. | Kiểm tra ownership trong service layer. |
| BR-013 | Judge bị lỗi hệ thống không đánh dấu bài sai. | Trả `INTERNAL_ERROR` hoặc `PENDING_RETRY`, phân biệt với lỗi code. |
| BR-014 | Chấm trắc nghiệm từ key và map đảo câu **đã cố định** lúc bắt đầu attempt. | Random chỉ khi tạo attempt, không random lại mỗi lần render. |
| BR-015 | Câu chọn một chỉ có 1 lựa chọn; nhiều lựa chọn phải so với tập đáp án đúng đầy đủ nếu không cấu hình partial credit. | Quy tắc điểm rõ ràng, không tùy tình huống UI. |
| BR-016 | Tổng điểm đề bằng tổng các điểm câu sau weighting/scoring; quy tắc làm tròn định trước (đề xuất 2 chữ số thập phân, round half-up hoặc một chuẩn thống nhất). | Có thể tái tính điểm từ event/snapshot. |
| BR-017 | Bài thi được nộp nhưng code đang chấm thì trạng thái điểm là `grading`, không gọi `final`. | UI hiển thị phần đang chờ thay vì 0 điểm sai. |
| BR-018 | Nút chạy thử không làm tăng số lần nộp chính thức, có quota riêng. | Cần bảng execution/run và submission riêng. |
| BR-019 | Học sinh không được thay role, owner, score, test visibility, deadline bằng request body ngoài hợp đồng API. | Input whitelist; field-level authorization. |
| BR-020 | Câu hỏi và bài riêng tư không được index ở công cụ tìm kiếm; link download file private phải có thời hạn/ủy quyền. | Không public Supabase bucket một cách mặc định. |
| BR-021 | Giáo viên có thể xem code bài nộp phục vụ chấm và hỗ trợ, nhưng không được chia sẻ cho lớp công khai nếu không có quyền/chính sách. | Quy định truy cập và lưu audit. |
| BR-022 | Kết quả bài làm cần phân biệt `submitted_at`, `graded_at`, `published_at` của kết quả. | Không suy diễn giờ công bố từ giờ chấm. |
| BR-023 | Ngôn ngữ đầu tiên chỉ hỗ trợ Python 3; kiến trúc cho phép mở rộng, nhưng không dựng nhiều runtime ở MVP. | Test cases/adapter versioned theo language. |
| BR-024 | Khi admin sửa điểm hoặc rejudge phải lưu actor, lý do, điểm cũ và điểm mới. | Audit không được cập nhật điểm cũ mà không lưu dấu. |
| BR-025 | Không thực hiện auto submit chỉ bằng JavaScript timer. | Phải có server-side expiry check và worker/cron reconciliation. |
| BR-026 | Mọi giới hạn tài nguyên, quota và penalty phải được hiển thị trước hành động bị ảnh hưởng. | UI có chính sách minh bạch cho học sinh. |

### 4.1. Máy trạng thái

**Problem:** `draft` → `in_review` (P2) → `published` → `archived`; có thể `published` → `draft_revision` để sửa mà không ảnh hưởng version đang dùng.

**Exam:** `draft` → `scheduled` hoặc `open` → `closed` → `archived`; `cancelled` chỉ khi policy xử lý attempt đã tạo được định nghĩa.

**Attempt:** `in_progress` → `submitted` hoặc `expired` → `grading` → `graded`; có thể `grading_failed` → `grading` sau retry; `finalized` phải khóa nội dung làm bài.

**Submission:** `queued` → `running` → một trong `accepted`, `wrong_answer`, `compile_error`, `runtime_error`, `time_limit_exceeded`, `memory_limit_exceeded`, `internal_error`; sửa điểm/rejudge không thay code snapshot.

**Assignment:** `draft` → `scheduled` → `active` → `closed` → `archived`.

### 4.2. Chính sách giờ thi chi tiết

- `opens_at`: thời điểm sớm nhất bắt đầu attempt; `closes_at`: thời điểm không được tạo attempt mới và có thể là hạn kết thúc, tùy policy.
- `duration_minutes`: thời lượng tối đa tính từ `started_at`.
- **[Đề xuất mặc định]** `ends_at = min(started_at + duration, closes_at)`; hiển thị cảnh báo nếu vào thi muộn không đủ thời gian.
- **Tùy chọn P2** `require_full_duration`: từ chối bắt đầu nếu thời gian còn lại trước `closes_at` ngắn hơn `duration`.
- Refresh hoặc mở nhiều tab không làm reset đồng hồ. Request vào muộn có thể xem kết quả/trạng thái nhưng không chỉnh đáp án.
- Chấm chính xác theo bản ghi câu trả lời cuối cùng có `saved_at <= ends_at` đã được server xác nhận.
- Mọi gia hạn hợp lệ phải cập nhật server, log và gửi lại hạn mới cho client.

---

## 5. Luồng nghiệp vụ (Use Cases) chi tiết

### UC-01. Giáo viên import Markdown và xuất bản bài luyện

- **Actor:** Teacher.
- **Tiền điều kiện:** Đăng nhập, có quyền `problem:create`.
- **Dữ liệu đầu vào:** File `.md` hoặc source Markdown, metadata, public sample tests, hidden tests, starter code, hint, đáp án tham chiếu.
- **Luồng chính:**
  1. Mở `/teacher/problems/new`, chọn **Upload .md** hoặc soạn thủ công.
  2. Hệ thống parse front matter theo whitelist, nạp nội dung, bật live preview.
  3. Giáo viên chỉnh tên, độ khó, tags, visibility, chọn `stdin/stdout` hay `function-call`.
  4. Giáo viên nhập test case và lời giải chuẩn riêng; bấm **Chạy xác minh**.
  5. Judge kiểm tra đáp án chuẩn; hệ thống báo test pass/fail hoặc lỗi cấu hình.
  6. Giáo viên lưu nháp; preview dưới góc nhìn học sinh.
  7. Bấm **Xuất bản**; server kiểm tra điều kiện publish, tạo revision cố định và ghi audit.
  8. Bài xuất hiện trong danh sách phù hợp với visibility.
- **Ngoại lệ:** `.md` không phải UTF-8; upload vượt size; front matter sai; test trống; code chuẩn không qua test; người dùng mất quyền; conflict version.
- **Hậu điều kiện:** Có Problem revision published; private tests không xuất hiện trên API student.
- **AC-UC-01:** Import → preview → lưu → publish → mở URL ở tài khoản học sinh; kiểm tra nội dung và quyền đúng như cấu hình.

### UC-02. Học sinh luyện và nộp code

- **Actor:** Student.
- **Tiền điều kiện:** Có quyền xem problem, tài khoản hoạt động.
- **Luồng chính:**
  1. Mở kho bài, lọc theo `Sắp xếp`, độ khó `Dễ`, trạng thái `Chưa giải`.
  2. Mở problem, xem Markdown và ví dụ trong pane bên trái.
  3. Monaco hiển thị starter code. Học sinh viết hàm và `print()` (theo yêu cầu đề).
  4. Editor lưu bản nháp; góc trên hiển thị trạng thái `Đã lưu` và thời gian.
  5. Bấm **Chạy thử**; API tạo run job, worker thực thi, hiển thị stdout/stderr và verdict.
  6. Học sinh sửa code và bấm **Nộp bài**; backend lưu submission snapshot.
  7. Judge chấm toàn bộ test, server ghi kết quả; UI cập nhật trạng thái.
  8. Học sinh xem điểm, nhóm lỗi và lịch sử nộp.
- **Ngoại lệ:** Rate-limit, syntax error, TLE, worker không khả dụng, mất mạng, access revoked, problem archived.
- **Hậu điều kiện:** Submission lưu bất biến; tiến độ của bài được tính lại.
- **AC-UC-02:** Code đúng mẫu nhưng sai hidden test nhận Wrong Answer; code đúng toàn bộ nhận Accepted; không lộ input ẩn.

### UC-03. Giáo viên tạo và giao đề kiểm tra

- **Actor:** Teacher quản lý lớp.
- **Luồng chính:**
  1. Tại `/teacher/exams/new`, nhập tên, mô tả, thời lượng, ngày mở/đóng.
  2. Chọn câu trắc nghiệm và coding từ ngân hàng; hệ thống lấy revision hợp lệ.
  3. Đặt điểm từng câu, tổng điểm, đảo thứ tự, số attempt và chính sách hiện kết quả.
  4. Xem trước đề ở chế độ học sinh; kiểm tra câu có đáp án/test hợp lệ.
  5. Publish/schedule exam; tạo assignment đến một hoặc nhiều lớp phụ trách.
  6. Học sinh trong lớp thấy đề khi đến lịch; học sinh ngoài lớp không thể mở.
- **Ngoại lệ:** Đề trống, câu bị khóa/không hợp lệ, lớp không có quyền, giờ đóng trước giờ mở, tổng điểm lỗi.
- **AC-UC-03:** Cùng một exam có trắc nghiệm và code; bản published không bị sửa trực tiếp khi đã có attempt.

### UC-04. Học sinh làm đề có giới hạn thời gian

- **Actor:** Student được giao exam.
- **Tiền điều kiện:** Đã xác thực, exam đang mở, attempt count hợp lệ.
- **Luồng chính:**
  1. Xem luật thi và bấm bắt đầu; server tạo attempt `in_progress`.
  2. Nhận danh sách câu đã random theo seed attempt, `ends_at` của server.
  3. Trả lời trắc nghiệm, viết code; đổi câu bằng mục lục, đánh dấu xem lại.
  4. Client auto-save từng câu lên server; hiển thị timestamp xác nhận.
  5. Khi còn 5 phút/1 phút, UI cảnh báo (mốc [Đề xuất]).
  6. Học sinh bấm **Nộp bài**; xác nhận số câu chưa làm; server finalize idempotent.
  7. Trắc nghiệm được chấm ngay, code vào hàng đợi; kết quả theo policy của exam.
- **Nhánh thay thế A — Hết giờ:** Server khóa ghi và finalize từ dữ liệu đã nhận, dù client không mở.
- **Nhánh thay thế B — Mất mạng:** UI có nhãn `Chưa đồng bộ`; bản local chỉ là dữ liệu tạm; reconnect trước hạn để đồng bộ.
- **Nhánh thay thế C — Reload hoặc mở tab thứ hai:** Server trả cùng attempt, cùng thứ tự câu và cùng hạn nộp; chống ghi đè dựa version/sequence.
- **AC-UC-04:** Đổi giờ máy không kéo dài được kỳ thi; sau nộp không cập nhật đáp án qua API.

### UC-05. Giáo viên xem kết quả, xuất bảng điểm

- **Actor:** Teacher thuộc lớp.
- **Luồng chính:**
  1. Mở lớp → chọn assignment/exam → xem bảng kết quả.
  2. Lọc theo trạng thái chưa làm, đã nộp, đang chấm, hoàn tất; sort theo điểm.
  3. Xem chi tiết một học sinh: attempt, thời gian, đáp án, verdict từng câu.
  4. Nếu policy cho phép, yêu cầu rejudge hoặc sửa điểm thủ công có lý do/audit.
  5. Xuất CSV/XLSX theo bộ lọc và quyền truy cập.
- **Ngoại lệ:** Worker còn pending; đề chưa công bố điểm; export quá lớn; quyền giáo viên bị thu hồi.
- **AC-UC-05:** Điểm tổng = tổng điểm câu đã chấm; giáo viên ngoài lớp bị 403.

### UC-06. Học sinh xem lại và học từ lỗi

- **Actor:** Student.
- **Luồng:** Mở submission/attempt đã được phép hiển thị → xem verdict và lỗi → mở gợi ý (nếu có) → luyện bài tương tự hoặc visualizer → nộp lại bài luyện.
- **AC-UC-06:** Không hiển thị đáp án trong đề thi trước thời điểm policy cho phép; bài luyện được phép nộp lại theo quota.

---

## 6. Mô hình dữ liệu nghiệp vụ đề xuất

> Mô hình **định hướng logic**, không phải migration SQL đã duyệt. Tên bảng có thể điều chỉnh theo Sequelize conventions, nhưng business keys, ownership và snapshot cần được giữ.

### 6.1. Danh sách bảng

| Bảng | Trường cốt lõi | Quan hệ / ràng buộc |
|---|---|---|
| `profiles` | `id = auth_user_uuid`, `display_name`, `avatar_path`, `status`, `timezone` | 1:1 Supabase Auth user; không lưu password |
| `user_roles` | `user_id`, `role`, `scope`, `scope_id` | Unique trên user+role+scope; audit khi thay đổi |
| `classrooms` | `id`, `owner_id`, `name`, `school_year`, `join_code_hash`, `status` | `owner_id` → profiles |
| `class_members` | `classroom_id`, `user_id`, `member_role`, `status`, `joined_at` | Unique (`classroom_id`, `user_id`) |
| `topics` / `tags` | `id`, `slug`, `name`, `status` | Slug unique |
| `problems` | `id`, `slug`, `owner_id`, `current_revision_id`, `visibility`, `status` | Slug unique; FK revision |
| `problem_revisions` | `id`, `problem_id`, `version`, `title`, `content_md`, `difficulty`, `language`, `judge_mode`, `starter_code`, `constraints_json` | Unique (`problem_id`, `version`) |
| `problem_tags` | `problem_id`, `tag_id` | Composite PK |
| `problem_tests` | `id`, `problem_revision_id`, `visibility`, `input`, `expected`, `weight`, `order` | Chỉ server/judge nhận hidden data; cân nhắc mã hóa/quản lý riêng |
| `problem_solutions` | `problem_revision_id`, `reference_code`, `explanation_md` | Private, không đưa API học sinh |
| `problem_hints` | `problem_revision_id`, `level`, `content_md`, `unlock_rule` | Unique revision+level |
| `problem_drafts` | `user_id`, `problem_id`, `problem_revision_id`, `code`, `version`, `saved_at` | Unique user+problem, concurrency control |
| `code_runs` | `id`, `user_id`, `problem_revision_id`, `code_hash`, `status`, `stdout_excerpt`, `created_at` | Dùng cho Run; quota riêng |
| `submissions` | `id`, `user_id`, `problem_revision_id`, `code`, `status`, `score`, `submitted_at`, `graded_at`, `idempotency_key` | Immutable snapshot; unique key trong phạm vi action |
| `submission_test_results` | `submission_id`, `test_id`, `passed`, `duration_ms`, `memory_kb`, `visibility` | Chỉ trả thông tin được phép |
| `questions` | `id`, `owner_id`, `type`, `status`, `current_revision_id` | Type choice/coding |
| `question_revisions` | `id`, `question_id`, `version`, `body_md`, `answer_private_json`, `explanation_md`, `problem_revision_id` | Chính sách trả answer riêng |
| `exams` | `id`, `owner_id`, `current_revision_id`, `status` | Sở hữu và phiên bản |
| `exam_revisions` | `id`, `exam_id`, `version`, `title`, `duration_minutes`, `opens_at`, `closes_at`, `policy_json` | Immutable khi mở |
| `exam_items` | `id`, `exam_revision_id`, `question_revision_id`, `sequence`, `points` | Unique (`exam_revision_id`, `sequence`) |
| `exam_attempts` | `id`, `exam_revision_id`, `student_id`, `attempt_no`, `started_at`, `ends_at`, `submitted_at`, `status`, `seed`, `score` | Unique exam/student/attempt_no |
| `attempt_items` | `id`, `attempt_id`, `exam_item_id`, `display_sequence`, `choice_order_json` | Random mapping snapshot |
| `attempt_answers` | `attempt_item_id`, `answer_json`, `code`, `revision_counter`, `saved_at` | Unique attempt_item; concurrency control |
| `attempt_grades` | `attempt_item_id`, `points_awarded`, `grading_status`, `grader_type`, `graded_at`, `reason` | Versioned/auditable khi sửa |
| `assignments` | `id`, `creator_id`, `classroom_id`, `target_type`, `target_id`, `opens_at`, `due_at`, `policy_json` | Target exam/problem/collection |
| `assignment_exceptions` | `assignment_id`, `student_id`, `extra_time`, `due_override`, `attempt_override` | Có reason/audit |
| `notifications` | `id`, `recipient_id`, `type`, `payload_json`, `read_at`, `created_at` | Truy cập theo recipient |
| `content_assets` | `id`, `owner_id`, `storage_path`, `mime_type`, `size`, `visibility` | Supabase Storage path, access rules |
| `audit_logs` | `id`, `actor_id`, `action`, `resource_type`, `resource_id`, `before_json`, `after_json`, `request_id`, `created_at` | Chỉ đọc bởi quyền phù hợp; giới hạn PII |
| `judge_jobs` | `id`, `submission_id/code_run_id`, `status`, `attempts`, `created_at`, `finished_at`, `error_code` | Retry có kiểm soát, worker ownership |

### 6.2. ERD khái niệm (Mermaid)

```mermaid
erDiagram
  PROFILES ||--o{ CLASS_MEMBERS : joins
  CLASSROOMS ||--o{ CLASS_MEMBERS : contains
  PROFILES ||--o{ PROBLEMS : authors
  PROBLEMS ||--o{ PROBLEM_REVISIONS : versions
  PROBLEM_REVISIONS ||--o{ PROBLEM_TESTS : tests
  PROFILES ||--o{ SUBMISSIONS : sends
  PROBLEM_REVISIONS ||--o{ SUBMISSIONS : graded_against
  PROFILES ||--o{ EXAMS : creates
  EXAMS ||--o{ EXAM_REVISIONS : versions
  EXAM_REVISIONS ||--o{ EXAM_ITEMS : contains
  EXAM_REVISIONS ||--o{ EXAM_ATTEMPTS : has
  PROFILES ||--o{ EXAM_ATTEMPTS : takes
  EXAM_ATTEMPTS ||--o{ ATTEMPT_ITEMS : presents
  ATTEMPT_ITEMS ||--o| ATTEMPT_ANSWERS : stores
  ATTEMPT_ITEMS ||--o| ATTEMPT_GRADES : grades
  CLASSROOMS ||--o{ ASSIGNMENTS : receives
```

### 6.3. Chỉ mục, transaction, đồng thời

1. **Indexes:** `problems.slug`, `problems.status/visibility`, `submissions(user_id,submitted_at)`, `exam_attempts(exam_revision_id,student_id)`, `assignments(classroom_id,due_at)`, `audit_logs(resource_type,resource_id,created_at)`.
2. **Unique:** lớp/thành viên; mã slug; attempt number; snapshot question order; idempotency keys.
3. **Transactions:** tạo exam revision + items, bắt đầu attempt + instantiated items, finalize attempt + snapshot locks, đổi role, ghi điểm + audit.
4. **Optimistic concurrency:** draft và attempt answer dùng `revision_counter` hoặc `updated_at` để tránh hai tab ghi đè; server trả 409 Conflict hoặc hòa giải hợp lệ.
5. **Lưu trữ:** binary files trong Supabase Storage, metadata trong PostgreSQL; không lưu file `.md`/ảnh lớn lẫn text binary vào mọi hàng DB.
6. **Multi-tenant tương lai:** mọi dữ liệu có owner/classroom scope; nếu sau này có organization, bổ sung `organization_id` theo migration có kiểm soát.

---

## 7. Thiết kế API sơ bộ (REST, `/api/v1`)

> Đây là **hợp đồng mức khái niệm**; khi code cần xuất OpenAPI 3.x với request/response Zod schemas dùng chung. Tất cả endpoint có phân quyền tương ứng; tên có thể tinh chỉnh mà không thay đổi nghiệp vụ.

| Method | Endpoint | Actor | Mục đích |
|---|---|---|---|
| `GET` | `/me` | Auth | Profile/role/scopes |
| `PATCH` | `/me` | Auth | Cập nhật hồ sơ |
| `GET` | `/problems` | Có quyền | Tìm/lọc/phân trang bài |
| `GET` | `/problems/:slug` | Có quyền | Nội dung published theo visibility |
| `POST` | `/teacher/problems` | Teacher | Tạo draft |
| `PATCH` | `/teacher/problems/:id` | Owner/Editor | Chỉnh metadata/draft |
| `POST` | `/teacher/problems/:id/validate` | Owner/Editor | Kiểm tra test + tham chiếu |
| `POST` | `/teacher/problems/:id/publish` | Owner/Editor | Publish revision |
| `POST` | `/teacher/assets` | Teacher | Upload hoặc cấp signed upload (theo policy) |
| `PUT` | `/problems/:id/draft` | Student | Lưu nháp code với revision counter |
| `POST` | `/problems/:id/runs` | Student | Chạy thử |
| `POST` | `/problems/:id/submissions` | Student | Nộp bài, idempotent |
| `GET` | `/submissions/:id` | Chủ bài/Teacher | Chi tiết submission/điểm |
| `GET` | `/submissions/:id/status` | Chủ bài/Teacher | Poll trạng thái job khi chưa có SSE |
| `GET` | `/classrooms` | Auth | Danh sách lớp |
| `POST` | `/classrooms` | Teacher | Tạo lớp |
| `POST` | `/classrooms/join` | Student | Gửi mã lớp |
| `GET` | `/classrooms/:id/members` | Teacher/Member theo quyền | Danh sách thành viên |
| `POST` | `/assignments` | Teacher | Giao bài/đề |
| `GET` | `/assignments` | Có quyền | Danh sách được giao |
| `GET` | `/teacher/questions` | Teacher | Ngân hàng câu hỏi |
| `POST` | `/teacher/questions` | Teacher | Tạo câu hỏi |
| `POST` | `/teacher/exams` | Teacher | Tạo draft exam |
| `POST` | `/teacher/exams/:id/publish` | Teacher | Mở/schedule đề |
| `GET` | `/exams` | Student/Teacher | Đề đã được phép xem |
| `GET` | `/exams/:id/instructions` | Student | Chính sách làm bài |
| `POST` | `/exams/:id/attempts` | Student | Bắt đầu/resume attempt |
| `GET` | `/attempts/:id` | Student chủ attempt | Nội dung và `ends_at` |
| `PUT` | `/attempts/:id/answers/:itemId` | Student chủ attempt | Autosave đáp án/idempotent version |
| `POST` | `/attempts/:id/submit` | Student/Server job | Finalize attempt |
| `GET` | `/attempts/:id/result` | Có quyền | Kết quả theo disclosure policy |
| `GET` | `/teacher/exams/:id/results` | Teacher có quyền | Bảng điểm |
| `GET` | `/teacher/exams/:id/export` | Teacher có quyền | CSV/XLSX |
| `GET` | `/admin/audit-logs` | Admin | Xem audit theo filter |
| `GET` | `/health` | Public/internal | Liveness |
| `GET` | `/ready` | Internal | Readiness DB / dependencies |

### 7.1. Ví dụ hợp đồng nộp bài

**Request:** `POST /api/v1/problems/:id/submissions`

```json
{
  "problemRevisionId": "uuid-revision",
  "language": "python3",
  "code": "def sap_xep_tang(ds):\n    return ds",
  "idempotencyKey": "client-generated-uuid"
}
```

**Response `202 Accepted`:**

```json
{
  "success": true,
  "data": {
    "submissionId": "uuid-submission",
    "status": "queued",
    "createdAt": "2026-12-04T09:00:00Z"
  }
}
```

**Response sau khi chấm, ví dụ:**

```json
{
  "success": true,
  "data": {
    "submissionId": "uuid-submission",
    "status": "wrong_answer",
    "passedTests": 1,
    "totalTests": 5,
    "score": 2.0,
    "scoreMax": 10.0,
    "visibleFeedback": "Kết quả sai ở một số trường hợp kiểm thử"
  }
}
```

**Lưu ý:** `passedTests`/`totalTests` chỉ hiển thị khi chính sách problem cho phép; không gửi `expectedOutput`, `input`, private testcase details trong kết quả student nếu là hidden.

### 7.2. Mã lỗi API mẫu

| HTTP | Error code | Tình huống |
|---:|---|---|
| 400 | `INVALID_REQUEST` | Payload thiếu/sai cấu trúc |
| 401 | `UNAUTHENTICATED` | Token không hợp lệ/hết hạn |
| 403 | `FORBIDDEN` | Không có quyền trên tài nguyên |
| 404 | `NOT_FOUND` | Không tồn tại hoặc ẩn đối với user |
| 409 | `VERSION_CONFLICT` | Autosave từ tab/bản cũ |
| 409 | `ALREADY_FINALIZED` | Attempt đã nộp |
| 422 | `VALIDATION_ERROR` | Dữ liệu nghiệp vụ sai |
| 429 | `RATE_LIMITED` | Chạy/nộp quá quota |
| 503 | `JUDGE_UNAVAILABLE` | Judge không phục vụ được |

---

## 8. Yêu cầu phi chức năng (NFR)

Các chỉ tiêu có số là **[Đề xuất để chốt sau khi khảo sát quy mô]**. Không tự xem đây là SLA đã ký kết.

| ID | Nhóm | Yêu cầu | Cách kiểm thử |
|---|---|---|---|
| NFR-SEC-01 | Auth | Express verify JWT hợp lệ, RBAC + ownership; không tin frontend route guard. | Tests 401/403 và IDOR. |
| NFR-SEC-02 | Sandbox | User code chạy tách biệt, không có quyền truy cập env/network/host FS ngoài sandbox được cấp. | Threat-model review, penetration tests có kiểm soát. |
| NFR-SEC-03 | Storage | File private có access control/signed URLs; bucket công khai chỉ dùng asset công khai. | URL hết hạn/không có quyền không xem được. |
| NFR-SEC-04 | Secrets | Secret DB, Supabase server keys chỉ ở server; không log hoặc đưa vào JS bundle. | CI secret scan, kiểm tra bundle và network. |
| NFR-SEC-05 | Input | Sanitize Markdown và chống XSS, injection, path traversal, CSV formula injection. | Security test payload ở editor, import/export. |
| NFR-SEC-06 | Audit | Nhật ký cho thay role, sửa điểm, publish, rejudge, đổi deadline, export dữ liệu. | Kiểm tra action có actor, timestamp, resource. |
| NFR-PERF-01 | Performance | [Đề xuất] API list/detail không chạy judge: p95 < 500 ms với tải mục tiêu được định nghĩa. | Load test kèm dataset và cấu hình hạ tầng. |
| NFR-PERF-02 | Editor | [Đề xuất] Editor tương tác ổn định với file code phổ thông <= 100 KB. | Test trên desktop và laptop phổ thông. |
| NFR-PERF-03 | Queue | [Đề xuất] Hiển thị queued nhanh; job judge có timeout và lịch sử retry; không bảo đảm latency cố định khi cao điểm. | Test với N job đồng thời, quan sát timeout/queue depth. |
| NFR-REL-01 | Availability | Liveness và readiness; graceful shutdown; kết quả pending được resume/retry. | Test restart server/worker khi job đang chạy. |
| NFR-REL-02 | Data | Lưu server với optimistic locking; không mất confirmed answer khi refresh. | Multi-tab/reload/reconnect tests. |
| NFR-REL-03 | Backup | [Đề xuất] Có lịch backup và thủ tục restore đã được diễn tập, phù hợp gói Supabase. | Restore test trên môi trường riêng. |
| NFR-USAB-01 | UX | Be Vietnam Pro toàn site, Ant Design thống nhất; dark/light; hiển thị Unicode tiếng Việt đúng. | QA desktop/mobile, dark/light. |
| NFR-USAB-02 | Responsive | Desktop >= 1024px: split pane; tablet/mobile: tabs hoặc layout xếp dọc. | Visual regression 360/390/768/1024/1440px. |
| NFR-USAB-03 | A11y | [Mục tiêu] WCAG 2.2 AA cho các luồng quan trọng: tương phản, focus, label, keyboard, text scaling. | Keyboard/screen-reader audit. |
| NFR-USAB-04 | Usability | Mọi thao tác nộp bài có trạng thái loading/success/fail, lỗi rõ bằng tiếng Việt. | UAT với người dùng lớp 11. |
| NFR-MAINT-01 | Code | TypeScript strict, npm workspaces, modular boundaries; contracts dùng chung; không circular imports. | lint/typecheck/build, dependency checks. |
| NFR-MAINT-02 | DB | Sequelize migrations versioned, không `sync({alter:true})` ở production. | CI kiểm tra migration test DB. |
| NFR-MAINT-03 | Tests | Unit + API integration + E2E luồng quan trọng; test DB riêng production. | CI test report. |
| NFR-OPS-01 | Monitoring | Request IDs, structured logging, metrics cho API/judge/queue/error rate, alert ngưỡng. | Tạo lỗi có kiểm soát thấy trên dashboard/log. |
| NFR-OPS-02 | Config | Env Zod validation, secrets không commit, tách local/staging/prod. | Mất env bắt buộc fail fast có giải thích. |
| NFR-PRIV-01 | Privacy | Chỉ thu thập thông tin cần thiết; phân quyền xuất dữ liệu học sinh; có chính sách retention. | Kiểm thử truy cập chéo lớp và export. |
| NFR-PRIV-02 | Compliance | Trước khi dùng thực tế với học sinh chưa thành niên, đánh giá yêu cầu về dữ liệu cá nhân và sự đồng ý theo pháp luật/chính sách áp dụng. | Checklist phê duyệt vận hành, không đưa dữ liệu thật trước khi hoàn tất. |

### 8.1. Trạng thái UI chuẩn cho mọi màn hình

- **Loading:** skeleton/spinner, ngăn bấm lặp các thao tác quan trọng.
- **Empty:** thông điệp rõ và CTA phù hợp, không hiện `null/undefined`.
- **Error:** có mô tả và hành động thử lại khi có thể; không lộ stack trace backend.
- **Saving:** `Đang lưu...` và `Đã lưu lúc HH:mm:ss` sau phản hồi server.
- **Offline/Failed sync:** hiện rõ nháp chưa lên server; không coi dữ liệu local là nộp hợp lệ.
- **Forbidden/Not found:** thông điệp an toàn, không tiết lộ dữ liệu riêng qua 404/403.

---

## 9. Ràng buộc kỹ thuật theo stack đã chọn

### 9.1. Monorepo reusable base

```text
root/
├── apps/
│   ├── web/                   # Next.js App Router, Ant Design, Monaco
│   ├── api/                   # Express.js + Sequelize + REST API
│   └── judge-worker/          # [P1] worker/sandbox adapter riêng (không chạy trong API)
├── packages/
│   ├── shared/                # TypeScript types, Zod schemas, API contracts
│   ├── ui/                    # Ant Design tokens và shared components
│   └── config/                # TS/ESLint/Prettier
├── infra/                     # Docker, DB, job queue, deployment
├── docs/                      # SRS, architecture, ADR, API, test plans
├── AGENTS.md
├── package.json               # npm workspaces
└── README.md
```

Các module nghiệp vụ như `problems`, `exams`, `assignments` chỉ thêm sau khi base hoạt động, không viết cứng vào reusable base chung.

### 9.2. Frontend

- Next.js App Router + TypeScript.
- Ant Design là UI component library chính; `@ant-design/nextjs-registry` cho SSR styling theo hướng dẫn chính thức.
- Font Be Vietnam Pro qua `next/font/google`; đồng bộ trong `ConfigProvider` font token.
- Skill **UI UX Pro Max** là yêu cầu của quy trình thiết kế; chỉ đánh dấu đã dùng nếu Codex thực sự cài và đọc skill trong môi trường code.
- Monaco Editor (`@monaco-editor/react`) load client-side; có completion provider cho snippet `def`, `for`, `if`, `return`, `print` tùy cấu hình luyện/thi.
- `react-markdown` + `remark-gfm` (hoặc tương đương tương thích) để render nội dung; không bật raw HTML tùy ý.
- TanStack Query cho server state; autosave cần cơ chế đồng bộ/phiên bản riêng, không chỉ cache ở client.

### 9.3. Backend / Database / Storage

- Node.js + Express.js + TypeScript; Zod validate; OpenAPI cho hợp đồng; Pino logs.
- Sequelize query/migration trên PostgreSQL của Supabase; DB connections chỉ server-side.
- Supabase Auth cho đăng nhập và JWT; backend xác minh token ký, issuer, audience, hạn dùng theo tài liệu hiện hành.
- Supabase Storage cho `.md` tùy chọn, ảnh, tài liệu và các tệp đính kèm; không dùng bucket public cho ảnh/file riêng tư.
- Bảo mật **không được dựa vào RLS của Supabase** nếu truy vấn bằng kết nối Sequelize có quyền DB khác với user browser; authorization của API là bắt buộc.
- Xem xét loại kết nối Supabase Postgres (direct/session pooler/transaction pooler) phù hợp với Sequelize, migration, prepared statements và mô hình hosting; không chọn chỉ theo port.
- Judge có job queue bền vững và worker sandbox; có thể bắt đầu với một worker riêng trong local và thay adapter khi triển khai production. Không dùng Express process để trực tiếp `exec` source người dùng.

### 9.4. Các nguồn tài liệu kỹ thuật cần đối chiếu khi code

- Supabase — JWT/Auth: <https://supabase.com/docs/guides/auth/jwts>
- Supabase — Kết nối PostgreSQL: <https://supabase.com/docs/guides/database/connecting-to-postgres>
- Monaco — Completion provider: <https://microsoft.github.io/monaco-editor/typedoc/functions/editor_editor_api.languages.registerCompletionItemProvider.html>
- Ant Design — Next.js App Router: <https://ant.design/docs/react/use-with-next>

Các URL là tài liệu tham khảo kỹ thuật, không thay thế SRS và tiêu chí nghiệm thu.

---

## 10. Kế hoạch phát triển theo giai đoạn (không trộn vào base)

### Phase 0 — Base nền tảng reusable

**Bắt buộc:** npm Workspaces; apps/web, apps/api; packages/shared/ui/config; env; Supabase Auth; Sequelize connection/migration; RBAC; Ant Design theme + Be Vietnam Pro; Monaco reusable component; logging/error handler; CI; CRUD demo độc lập; README/AGENTS.md.

**Điều kiện hoàn thành:** web/API chạy local, auth được kiểm thử (hoặc ghi rõ thiếu credentials), migration/test chạy với local DB, lint/typecheck/build pass. Chưa có logic luyện đề.

### Phase 1 — MVP CodeLab Classroom

**Luồng phải hoạt động trọn vẹn:**

1. Giáo viên đăng nhập, tạo lớp và cho học sinh tham gia.
2. Giáo viên tạo problem từ Markdown, cấu hình test case và publish.
3. Học sinh mở bài, code Python với Monaco, chạy thử và nộp; judge trả kết quả.
4. Giáo viên tạo trắc nghiệm, ghép problem thành exam, giao cho lớp.
5. Học sinh vào thi, đồng hồ server, autosave, nộp hoặc tự hết hạn, chấm điểm.
6. Giáo viên xem bảng điểm; học sinh xem kết quả theo policy.
7. API kiểm tra mọi quyền, dữ liệu private và hidden test không lộ.

**Chưa bắt buộc:** AI hints, visualization, học thích ứng, discussion.

### Phase 2 — Hoàn thiện trải nghiệm học tập

- Gợi ý 3 cấp, mô phỏng Bubble Sort và tìm kiếm, sổ tay lỗi sai.
- Ngân hàng câu hỏi nâng cao, tạo đề theo ma trận.
- Chấm tay/tự luận ngắn, lịch nhắc hạn, CSV import lớp, xem diff code.
- Phân tích chất lượng câu hỏi, dashboard nâng cao, ôn tập theo lỗi.

### Phase 3 — Mở rộng hệ thống

- AI tutor có chính sách, quiz adaptive, thêm ngôn ngữ lập trình.
- Tính năng cộng đồng có kiểm duyệt, achievement và challenge cá nhân.
- Multi-organization/multi-school nếu thực sự có nhu cầu.

### 10.1. Phụ thuộc triển khai

```mermaid
flowchart TD
  A[Base: Auth, RBAC, DB, UI] --> B[Content & Markdown Studio]
  A --> C[Classroom]
  B --> D[Problems & Test Cases]
  D --> E[Sandbox Judge]
  D --> F[Question Bank]
  F --> G[Exam Builder]
  C --> H[Assignments]
  G --> H
  E --> I[Practice Submissions]
  E --> J[Code Questions Grading]
  G --> K[Exam Attempt & Autosave]
  K --> J
  H --> K
  I --> L[Student & Teacher Reports]
  J --> L
  L --> M[Hints, Mistakes & Visualizer]
```

---

## 11. Danh sách kịch bản UAT / Acceptance Test

| ID | Kịch bản | Kết quả mong đợi |
|---|---|---|
| AC-001 | Học sinh đăng nhập và vào dashboard | Đúng profile, đúng lớp, không thấy lớp khác |
| AC-002 | Học sinh dùng token hết hạn/giả để gọi API | 401, không có dữ liệu |
| AC-003 | Học sinh gọi API teacher create problem | 403 |
| AC-004 | Teacher A mở problem draft của Teacher B | 403/404 theo policy |
| AC-005 | Tải `.md` có bảng, code block, tiếng Việt | Preview đúng định dạng, không hỏng dấu |
| AC-006 | Tải `.md` có `<script>` | Không execute script, nội dung hiển thị an toàn |
| AC-007 | Upload file quá lớn/sai định dạng | Validation error có thông điệp rõ |
| AC-008 | Giáo viên publish problem không có hidden test | Bị chặn hoặc có cảnh báo đúng cấu hình publish bắt buộc |
| AC-009 | Học sinh mở bài private không thuộc lớp | Bị chặn, không lộ nội dung qua API |
| AC-010 | Học sinh nhập code rồi reload | Nháp confirmed khôi phục đúng |
| AC-011 | Hai tab cùng sửa một nháp | Không ghi đè âm thầm bản mới; conflict được xử lý |
| AC-012 | Bấm chạy thử đúng code | Có verdict và output mẫu, không tạo submission chính thức |
| AC-013 | Chạy code sai cú pháp | `COMPILE_ERROR`/syntax error có dòng lỗi |
| AC-014 | Code đúng ví dụ nhưng sai hidden test | `WRONG_ANSWER`, không lộ hidden input |
| AC-015 | Học sinh double-click nộp / request retry | Chỉ tạo một submission cùng idempotency key |
| AC-016 | Code vòng lặp vô hạn | Sandbox timeout; API vẫn chạy bình thường |
| AC-017 | Code cố gọi mạng/đọc secret | Không truy cập được tài nguyên ngoài sandbox |
| AC-018 | Giáo viên giao exam cho lớp A | Lớp A thấy, lớp B không thấy |
| AC-019 | Bắt đầu exam và refresh | Cùng attempt, cùng thứ tự câu, cùng ends_at |
| AC-020 | Đảo đáp án trắc nghiệm trong exam | Chấm đúng theo mapping attempt |
| AC-021 | Học sinh đổi clock máy | Không kéo dài thời gian thi |
| AC-022 | Nộp đề khi còn 2 câu trống | Có xác nhận cảnh báo, nộp thành công nếu chọn tiếp tục |
| AC-023 | Hết giờ mà browser đang offline | Server khóa attempt, chấm phần đã confirmed, không nhận bản ghi muộn |
| AC-024 | Bấm nộp exam hai lần | Kết quả chỉ finalize một lần |
| AC-025 | Câu code còn đang chấm | Điểm hiển thị pending/provisional, không final giả |
| AC-026 | Học sinh xem exam answer trước giờ công bố | Không lấy được đáp án từ API |
| AC-027 | Thay đổi đề khi đã có attempt | Phải tạo revision, attempt cũ giữ nguyên snapshot |
| AC-028 | Giáo viên xuất bảng điểm lớp mình | File đúng filter, không chứa dữ liệu lớp khác |
| AC-029 | Giáo viên khác truy cập export không có quyền | 403 |
| AC-030 | Admin thay vai trò hoặc teacher sửa điểm | Có audit actor, thay đổi, thời gian, lý do |
| AC-031 | Judge worker bị restart khi đang chấm | Không mất submission, có retry/trạng thái thất bại rõ |
| AC-032 | Chuyển mobile 390px ở trang giải code | Không mất code; tab đề/code/kết quả dùng được |
| AC-033 | Chuyển dark/light | Ant Design + Monaco đồng bộ theme |
| AC-034 | Print một bài Markdown | Ẩn thanh điều hướng, code đọc được, không lộ test ẩn |
| AC-035 | Student xem history submission bằng ID người khác | Bị từ chối |
| AC-036 | Lưu draft bị mất mạng | UI hiện chưa đồng bộ, không thông báo “Đã lưu” sai |

### 11.1. Dataset kiểm thử tối thiểu

- 1 admin, 2 giáo viên, 5 học sinh thuộc 2 lớp, một học sinh thuộc cả hai lớp.
- 5 problems Python: đúng, sai hidden test, lỗi cú pháp, time limit, output-format.
- 2 bài Markdown có code block và bảng; 1 file chứa XSS test.
- 1 exam chỉ trắc nghiệm; 1 exam hỗn hợp trắc nghiệm + code; có câu multiple-choice và random options.
- 1 assignment mở, 1 quá hạn, 1 theo lịch tương lai.
- Các mốc thời gian kiểm thử: trước giờ mở, vừa bắt đầu, sắp hết giờ, đúng hạn, sau hạn, server/client clock lệch.

---

## 12. Backlog triển khai gợi ý cho Codex

| Sprint/Workstream | Module | Công việc | Phụ thuộc | Demo cuối sprint |
|---|---|---|---|---|
| S0 | `base` | Reusable monorepo, auth, DB, AntD, Monaco shell, CI | Không | Đăng nhập và mở dashboard skeleton |
| S1 | `classrooms`, `problems` | Classroom CRUD, MD Editor/preview, problem CRUD, permissions | S0 | GV import và publish 1 bài Markdown |
| S2 | `judge`, `submissions` | Test cases, judge sandbox, run, submit, history | S1 | HS giải bài Python và thấy verdict thật |
| S3 | `question-bank`, `exams` | Câu trắc nghiệm, đề thi builder, revision, assignment | S1/S2 | GV tạo và giao đề hỗn hợp cho lớp |
| S4 | `attempts`, `grading` | Exam timer, autosave, finalize, grade, result policy | S3 | HS thi 20 phút, refresh không mất bài |
| S5 | `reports`, `audit` | Kết quả lớp, export, audit, test bảo mật | S4 | GV xem/xuất điểm và UAT MVP |
| S6 (P2) | `hints`, `visualizer`, `mistakes` | Gợi ý 3 cấp, mô phỏng, sổ tay lỗi | MVP | HS ôn lỗi với minh họa thuật toán |

**Definition of Done cho mỗi module:** có migration nếu cần, Zod schema, route/service/repository, authorization, UI states, unit/API tests, OpenAPI cập nhật, xử lý lỗi, audit cho thao tác nhạy cảm, README/module note; không dựa vào dữ liệu mock khi báo chức năng đã hoàn thành.

---

## 13. Danh sách quyết định cần chốt trước khi code nghiệp vụ

| ID | Câu hỏi mở | Phương án đề xuất để khởi đầu |
|---|---|---|
| DEC-01 | Có cho khách xem bài tập không? | Cho xem bài public, yêu cầu login để chạy/nộp. |
| DEC-02 | Student tự đăng ký hay chỉ teacher mời? | Quản trị viên cấp tài khoản; thành viên được cấp có thể tham gia lớp bằng mã. |
| DEC-03 | Judge Python dùng stdin/stdout hay hàm `return`? | Hỗ trợ cả hai; từng bài chọn một chuẩn, UX ưu tiên bài viết hàm. |
| DEC-04 | Chạy code có giới hạn bao nhiêu? | Theo tier và tài nguyên thật, không hardcode một mức toàn hệ thống. |
| DEC-05 | Luyện có giới hạn số lượt nộp? | Không giới hạn cứng ở MVP, nhưng có rate limit/quota chống lạm dụng. |
| DEC-06 | Kết quả đề hiện khi nào? | Teacher chọn ngay / sau đóng / không công bố. |
| DEC-07 | Thời gian bắt đầu muộn có đủ duration? | Mặc định `min(start + duration, close)`, có cảnh báo. |
| DEC-08 | Một học sinh được thi mấy lần? | Mặc định 1, teacher cấu hình thêm. |
| DEC-09 | Khi mất mạng có nhận bài sau hạn không? | Không, trừ khi có ngoại lệ được teacher cho phép. |
| DEC-10 | Mặc định có AI gợi ý không? | Không; chỉ gợi ý thủ công từng cấp ở P2. |
| DEC-11 | Có cho giáo viên chỉnh bài thi đang mở? | Không chỉnh revision đang hoạt động; tạo revision mới. |
| DEC-12 | Có cần anti-cheat browser locking không? | Không hứa chặn tuyệt đối; có thể ghi log sự kiện P2 có thông báo. |
| DEC-13 | Dùng dữ liệu học sinh thật ngay không? | Chỉ sau khi rà soát quyền riêng tư, bảo mật và chính sách vận hành. |
| DEC-14 | SRS này có bao gồm LMS học video không? | Không; giáo án/Markdown có, video course để P3 nếu cần. |
| DEC-15 | Cần một hay nhiều trường/tổ chức? | Một tổ chức ở MVP, mô hình không khóa khả năng mở rộng. |

---

## 14. Quy tắc bàn giao cho AI coding agent (Codex)

1. Đọc `AGENTS.md`, tài liệu kiến trúc base và toàn bộ SRS này trước khi tạo module.
2. Không chuyển sang Prisma, NestJS, shadcn/ui hoặc pnpm nếu chưa được phép; giữ **Next.js + Ant Design + Be Vietnam Pro + Monaco + Express + Sequelize + Supabase PostgreSQL + npm Workspaces**.
3. Triển khai theo **S0 → S5**. Mỗi sprint có demo thực tế và checklist nghiệm thu; không xây toàn bộ chức năng một lần rồi mới test.
4. Tạo migration, Zod schema, OpenAPI, backend validation/authorization, tests trước hoặc đồng thời với UI.
5. UI dùng **UI UX Pro Max skill nếu thực sự có/cài được**, không tự nhận đã sử dụng nếu không có skill. Giữ thiết kế enterprise tối giản, học sinh dễ hiểu.
6. Không lưu hidden tests, reference solutions, Supabase secret keys hoặc database URL trong bundle client.
7. Luồng nộp/thi có idempotency, audit, snapshots và server clock.
8. Judge là ranh giới không tin cậy; phải có sandbox riêng và đánh giá bảo mật trước khi cho học sinh dùng thật.
9. Không tự tạo dữ liệu kiểm thử giống dữ liệu thật trong môi trường production; dùng seed phát triển.
10. Sau mỗi module, báo: file thay đổi, migration, API endpoints, UI screens, test đã chạy, kết quả thực, giới hạn còn lại.

### Prompt triển khai từ SRS (có thể copy vào Codex)

```text
Đọc toàn bộ docs/SRS_CodeLab_Classroom_Chi_Tiet.md và AGENTS.md.
Chỉ triển khai các yêu cầu của Sprint S1 trong mục 12 (giả định base S0 đã hoàn tất).

Bắt buộc:
- Dùng đúng stack đã chốt, không thay kiến trúc base.
- Tạo migration, Sequelize models, repository/services/controllers, Zod DTOs,
  API routes, OpenAPI, tests và UI Next.js/Ant Design cho S1.
- Bảo đảm phân quyền giáo viên và classroom ownership ở backend.
- Markdown render an toàn và có source/preview/import/export.
- Thêm trạng thái loading/empty/error/success; responsive và Be Vietnam Pro.
- Chạy npm run lint, typecheck, test, build; báo kết quả thực.
- Không triển khai S2–S6 khi chưa nghiệm thu S1.
- Nếu SRS có câu hỏi mở, dùng phương án đề xuất DEC tương ứng,
  ghi rõ giả định trong docs/DECISIONS.md.

Trước khi code: liệt kê requirement IDs S1 sẽ thực hiện.
Sau khi code: lập bảng Requirement ID → Files → Tests → Status.
```

---

## 15. Tiêu chí nghiệm thu tổng thể MVP

MVP đạt khi người kiểm thử có thể thực hiện **toàn bộ** chuỗi sau trên môi trường staging, sử dụng dữ liệu không nhạy cảm:

1. Tạo tài khoản giáo viên/học sinh → đăng nhập và đổi vai trò đúng quyền.
2. Giáo viên tạo lớp → học sinh tham gia bằng mã.
3. Giáo viên import một `.md` bài Python, preview, thêm test case mẫu/ẩn, publish.
4. Học sinh mở bài, dùng Monaco viết hàm Python, auto-save, chạy thử, nộp, được chấm trong sandbox.
5. Giáo viên tạo đề hỗn hợp 2 câu trắc nghiệm + 1 câu code, hẹn giờ, giao lớp.
6. Học sinh bắt đầu thi, chuyển câu, reload, tiếp tục, nộp bài; hệ thống chấm theo server clock và chính sách.
7. Giáo viên xem điểm, lọc và xuất bảng kết quả; học sinh xem kết quả đúng thời điểm được phép.
8. Kiểm thử mất mạng, double-click, chỉnh clock, đổi URL không có quyền, XSS và code độc hại trong sandbox.
9. CI lint/typecheck/test/build pass, migrations hoạt động trên test DB, audit và logging kiểm tra được.
10. README có cách chạy local, môi trường staging, secrets và các bước deploy an toàn.

**Tuyên bố trạng thái tài liệu:** Các yêu cầu ở đây là **đặc tả đề xuất**, chưa phải chức năng đã được xây xong. Chỉ chuyển một requirement thành `Done` sau khi có code chạy thật, test và bằng chứng nghiệm thu. Các chính sách [Đề xuất] phải được chốt trước khi đưa vào production.
