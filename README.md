# TriceHSK — Nền tảng học và luyện thi HSK 1–9

TriceHSK hỗ trợ học tiếng Trung qua từ vựng theo chủ đề, bài luyện Nghe, Nói, Đọc, Viết và đề thi thử. Học viên có thể theo dõi tiến độ, xem lại bài làm và thi đấu PK 1v1. Web quản trị hỗ trợ biên soạn học liệu, quản lý tài khoản, đề thi và doanh thu.

## Cấu trúc và công nghệ

| Thư mục | Vai trò | Công nghệ trong mã nguồn gốc |
| --- | --- | --- |
| `fe_user/` | Web học viên, gồm trang giới thiệu và khu vực học tập. | Next.js 15, React, Tailwind CSS 3. |
| `fe_admin/dashboard/` | Web dành cho quản trị viên và giáo viên theo quyền được cấp. | Next.js 16, React, Tailwind CSS 4. |
| `backend/` | REST API, xác thực, dữ liệu học tập, thanh toán và thi đấu. | NestJS 11, TypeORM, PostgreSQL. Redis hỗ trợ trạng thái PK. |
| `deploy/` | Cấu hình và công cụ triển khai của dự án. | Docker Compose, Nginx và Cloudflare Tunnel trong bản gốc. |

Bản nền gom web học viên từ repo `demohsk` và web quản trị, backend, công cụ triển khai từ repo `Trice_HSK_Admin`. [Repo web học viên](https://github.com/MeowChau/demohsk) · [Repo admin và backend](https://github.com/MeowChau/Trice_HSK_Admin)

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

## Chạy local với mã nguồn đầy đủ

Cài dependency từ các manifest và lockfile trong từng thư mục. Các lệnh dưới đây áp dụng khi đã có đầy đủ mã nguồn và cấu hình môi trường. Dùng Node.js theo cấu hình của từng repo. Backend ghi phiên bản trong `backend/.nvmrc`.

Chạy mỗi phần trong một terminal riêng. Các lệnh dùng PowerShell và bắt đầu tại thư mục gốc của bản đã ghép đủ ba phần.

**Backend**

```powershell
cd backend
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm ci
docker compose up -d postgres redis maildev
npm run migration:run
npm run start:dev
```

Cấu hình kết nối PostgreSQL và Redis trong `backend/.env` theo môi trường local trước khi chạy. API mặc định ở `http://localhost:3001/api/v1`, Swagger ở `http://localhost:3001/docs`.

**Web quản trị**

```powershell
cd fe_admin/dashboard
npm ci
npm run dev
```

Mở `http://localhost:3000`. Biến `NEXT_PUBLIC_API_URL` dùng để đổi địa chỉ API khi cần.

**Web học viên**

```powershell
cd fe_user
if (-not (Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm ci
npm run dev
```

Mở `http://localhost:3002`. Cấu hình `HSK_API_URL` cho API, `HSK_ADMIN_URL` cho web quản trị và `NEXT_PUBLIC_HSK_MEDIA_ORIGIN` cho tài nguyên. Đăng nhập Google, Azure Speech và PayOS cần cấu hình dịch vụ tương ứng để chạy trọn luồng.

## Kiểm tra backend và triển khai

- Mở [Swagger](http://localhost:3001/docs) sau khi backend khởi động để kiểm tra các endpoint và kiểu dữ liệu thực tế.
- Nếu backend báo lỗi kết nối PostgreSQL, kiểm tra container và các biến kết nối trong môi trường backend. Nếu trình duyệt báo lỗi CORS, đối chiếu origin đang mở với cấu hình backend.
- Xem hướng dẫn theo môi trường trong [tài liệu triển khai](deploy/README.md), [CI/CD](deploy/CI_CD.md) và [Cloudflare Tunnel](deploy/CLOUDFLARE.md). Biến kết nối giữa web học viên và API được ghi trong [hướng dẫn tích hợp](fe_user/BACKEND_INTEGRATION.md).

## Đóng góp

Tạo nhánh từ `main` cho phần việc của mình và mở Pull Request về `main`. Ghi trong PR phần đã thay đổi, màn hình hoặc API liên quan và kết quả kiểm thử. Đưa cấu hình mẫu lên Git và giữ cấu hình thật trong môi trường chạy.
