# TriceHSK — Nền tảng học và luyện thi HSK 1–9

TriceHSK hỗ trợ học tiếng Trung qua từ vựng theo chủ đề, bài luyện Nghe, Nói, Đọc, Viết và đề thi thử. Học viên có thể theo dõi tiến độ, xem lại bài làm và thi đấu PK 1v1. Web quản trị hỗ trợ biên soạn học liệu, quản lý tài khoản, đề thi và doanh thu.

## Cấu trúc và công nghệ

| Thư mục | Vai trò | Công nghệ trong mã nguồn gốc |
| --- | --- | --- |
| `fe_user/` | Web học viên, gồm trang giới thiệu và khu vực học tập. | Next.js 15, React, Tailwind CSS 3. |
| `fe_admin/dashboard/` | Web dành cho quản trị viên và giáo viên theo quyền được cấp. | Next.js 16, React, Tailwind CSS 4. |
| `backend/` | REST API, xác thực, dữ liệu học tập, thanh toán và thi đấu. | NestJS 11, TypeORM, PostgreSQL. Redis hỗ trợ trạng thái PK. |
| `deploy/` | Cấu hình và công cụ triển khai của dự án. | Docker Compose, Nginx và Cloudflare Tunnel trong bản gốc. |

Bản nền gom web học viên từ repo `demohsk` và web quản trị, backend, công cụ triển khai từ repo `Trice_HSK_Admin`.

Mã nguồn gốc dùng một backend NestJS tổ chức theo module. Web học viên gửi yêu cầu qua `/api/hsk` tới backend và dùng `/api/pk` để kết nối luồng thi đấu qua Socket.IO. Web quản trị dùng REST API của cùng backend.

## Chức năng trong mã nguồn gốc

### Web học viên

| Chức năng | Đường dẫn | Nội dung |
| --- | --- | --- |
| Giới thiệu và tài khoản | `/`, `/register`, `/login`, `/forgot-password`, `/reset-password` | Đăng ký học viên, chờ quản trị viên duyệt, đăng nhập email hoặc Google và đặt lại mật khẩu. |
| Hồ sơ và mục tiêu | `/profile` | Chỉnh sửa hồ sơ, ảnh đại diện, trình độ HSK và số phút học mỗi ngày. |
| Chủ đề và từ vựng | `/learning`, `/vocabulary` | Duyệt học liệu theo cấp HSK, tra từ, học bằng thẻ và ghi nhận mức độ ghi nhớ. |
| Luyện bốn kỹ năng | `/practice`, `/practice/writing/words` | Làm bài Nghe, Nói, Đọc, Viết. Luyện nói ghi âm và nhận điểm phát âm qua Azure Speech. Luyện viết theo nét chữ Hán dùng Hanzi Writer. |
| Đề thi thử và thanh toán | `/exams`, `/exams/[id]/attempt` | Xem cấu trúc đề, làm bài có giới hạn thời gian và mua quyền làm đề tính phí qua PayOS. |
| Kết quả và lịch sử | `/history`, `/results/[attemptId]` | Xem điểm, câu trả lời và kết quả của từng lần làm đề hoặc bài luyện đã lưu. |
| Tiến độ và thi đấu | `/dashboard`, `/rewards`, `/leaderboard`, `/games`, `/games/match` | Điểm danh, theo dõi chuỗi ngày học, EXP và xếp hạng. Ghép đối thủ theo cấp HSK và xem lịch sử trận PK. |

### Web quản trị

| Chức năng | Đường dẫn | Nội dung |
| --- | --- | --- |
| Đăng nhập và tổng quan | `/signin`, `/` | Đăng nhập quản trị và xem số liệu tài khoản, đề thi, trình độ HSK, mục tiêu học tập. |
| Quản lý học viên và giáo viên | `/students`, `/students/pending`, `/teachers`, `/teachers/stats` | Duyệt học viên, quản lý hồ sơ và trạng thái tài khoản, xem thống kê giáo viên. |
| Quản lý học liệu | `/data/topics`, `/data/vocabulary`, `/data/listening`, `/data/speaking`, `/data/reading`, `/data/writing` | Quản lý chủ đề, từ vựng và bộ bài luyện theo từng kỹ năng. |
| Ngân hàng câu hỏi và đề thi | `/questions`, `/exams` | Tạo, sửa, xem trước câu hỏi và cấu hình đề thi miễn phí hoặc tính phí. |
| Xếp hạng, doanh thu và truy vết | `/leaderboard/streak`, `/leaderboard/game`, `/revenue`, `/audit-logs` | Theo dõi chuỗi ngày học, kết quả PK, giao dịch mua đề và dữ liệu trước, sau khi chỉnh sửa. |

Màn xếp hạng đề thi trên web quản trị đang hoàn thiện. Màn lớp học trực tuyến, thông báo học viên và gửi yêu cầu hỗ trợ đang chờ tích hợp dữ liệu.

## Cài đặt và chạy local

Chuẩn bị Git, Node.js theo `backend/.nvmrc`, npm và Docker Desktop có Docker Compose. API chạy ở cổng 3001, web quản trị ở 3000 và web học viên ở 3002.

Bản nền hiện còn thiếu `fe_user/package.json`, `fe_admin/dashboard/package.json` và các tệp khởi động backend như `backend/src/main.ts`. Để chạy demo ngay, dùng mã nguồn đầy đủ đã có trên máy theo các đường dẫn bên dưới. Khi bản nền đã hợp nhất đủ mã nguồn và lockfile, có thể thay các thư mục tương ứng bằng `backend`, `fe_admin/dashboard` và `fe_user` trong cùng repo.

### Chuẩn bị thư mục local

Các lệnh PowerShell bên dưới dùng đường dẫn ví dụ trên ổ D. Thay chúng bằng thư mục mã nguồn đầy đủ đã có trên máy.

| Đường dẫn ví dụ | Thành phần |
| --- | --- |
| `D:\TriceHSK_demo_server\backend` | Backend API |
| `D:\TriceHSK_demo_server\fe_admin\dashboard` | Web quản trị |
| `D:\TriceHSK_demo_user` | Web học viên |

Script tạo dữ liệu mẫu nằm trong `backend/scripts/seed-demo.cjs` của bản nền.

### Khởi tạo cơ sở dữ liệu và chạy backend

Chạy từ thư mục backend của bản đầy đủ. Dùng database PostgreSQL local dành riêng cho demo. Thiết lập môi trường bằng các giá trị local trong `.env.example`.

```powershell
Set-Location D:\TriceHSK_demo_server\backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm ci
docker compose up -d postgres redis maildev
docker compose exec -T postgres pg_isready
```

Khi PostgreSQL báo `accepting connections`, chạy migration và script demo:

```powershell
npm run migration:run
node D:\TriceHSK_cuoi_ky\backend\scripts\seed-demo.cjs
npm run start:dev
```

Nếu đang chạy từ thư mục `backend` của bản nền đầy đủ, dùng `node scripts/seed-demo.cjs`. Script đọc `.env` từ thư mục làm việc hiện tại. API ở [localhost:3001/api/v1](http://localhost:3001/api/v1) và tài liệu API ở [localhost:3001/docs](http://localhost:3001/docs).

### Chạy web quản trị

Mở terminal riêng:

```powershell
Set-Location D:\TriceHSK_demo_server\fe_admin\dashboard
npm ci
$env:NEXT_PUBLIC_API_URL = 'http://localhost:3001/api/v1'
npm run dev
```

### Chạy web học viên

Mở terminal riêng:

```powershell
Set-Location D:\TriceHSK_demo_user
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm ci
npm run dev
```

Mẫu `.env.example` của web học viên trỏ đến API và web quản trị local. Demo đăng nhập bằng email. Luồng Google, Azure Speech và PayOS cần cấu hình dịch vụ tương ứng.

## Tài khoản và học liệu demo

| Vai trò | Email | Mật khẩu | Trang đăng nhập |
| --- | --- | --- | --- |
| Quản trị viên | `admin@demo.tricehsk.test` | `TriceHSK-Demo-2026!` | [Web quản trị](http://localhost:3000/signin) |
| Giáo viên | `teacher@demo.tricehsk.test` | `TriceHSK-Demo-2026!` | [Web quản trị](http://localhost:3000/signin) |
| Học viên | `student@demo.tricehsk.test` | `TriceHSK-Demo-2026!` | [Web học viên](http://localhost:3002/login) |

Các tài khoản demo ở trạng thái hoạt động và dành cho database local. Script cũng tạo bốn từ vựng, bộ bài **[Demo] Luyện đọc - Chào hỏi HSK 1** và đề **[Demo] Đề làm quen HSK 1**, mỗi bài có hai câu cùng chủ đề. Trên database mới, đề này là đề miễn phí đầu tiên của HSK 1. Chạy lại script sẽ giữ dữ liệu đã tạo và bổ sung các mục còn thiếu. [Script tạo dữ liệu demo](backend/scripts/seed-demo.cjs)

## Đóng góp

Tạo nhánh từ `main` cho phần việc của mình và mở Pull Request về `main`. Ghi trong PR phần đã thay đổi, màn hình hoặc API liên quan và kết quả kiểm thử. Đưa cấu hình mẫu lên Git và giữ cấu hình thật trong môi trường chạy.
