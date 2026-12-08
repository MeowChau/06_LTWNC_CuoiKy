# TriceHSK

TriceHSK là nền tảng học tiếng Trung và luyện thi HSK. Học viên học từ vựng, luyện Nghe, Nói, Đọc, Viết, làm đề thử và theo dõi tiến độ. Quản trị viên và giáo viên dùng trang quản trị để quản lý học liệu theo quyền.

| Thành phần | Thư mục | Địa chỉ local |
| --- | --- | --- |
| Web học viên (Next.js) | fe_user | http://localhost:3002 |
| Web quản trị (Next.js) | fe_admin/dashboard | http://localhost:3000 |
| API (NestJS, TypeORM, PostgreSQL) | backend | http://localhost:3001/api/v1 |
| Swagger | backend | http://localhost:3001/docs |

## 1. Chuẩn bị

Cài Git, Node.js 24 theo [backend/.nvmrc](backend/.nvmrc), npm và Docker Desktop. Khởi động Docker trước khi tạo PostgreSQL.

```powershell
git clone https://github.com/MeowChau/06_RIPT1411-2026-01_LTWNC_CuoiKy.git
cd 06_RIPT1411-2026-01_LTWNC_CuoiKy
```

**Trạng thái nhánh main.** Có thể khởi tạo và kiểm tra dữ liệu demo theo bước 2. Chạy đủ ba ứng dụng cần hợp nhất các tệp còn thiếu, gồm `backend/src/app.module.ts`, `backend/src/database/data-source.ts` và `fe_admin/dashboard/src/components/auth/SignInForm.tsx`. Bước 3 ghi lệnh chạy sau khi mã nguồn đã hợp nhất.

## 2. Tạo PostgreSQL và dữ liệu demo

Từ thư mục gốc, tạo PostgreSQL local trên cổng 55432. Cổng này được đặt riêng để có thể chạy cùng PostgreSQL trên cổng mặc định 5432.

```powershell
docker run -d --name tricehsk-demo-db -p 127.0.0.1:55432:5432 -e POSTGRES_USER=root -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=tricehsk_demo postgres:17.9-alpine
docker exec tricehsk-demo-db pg_isready -U root -d tricehsk_demo
```

Dùng lệnh `docker run` ở lần đầu. Các lần sau chạy `docker start tricehsk-demo-db` nếu container đã dừng. Chờ `pg_isready` báo `accepting connections`.

```powershell
cd backend
if (!(Test-Path .env)) { Copy-Item .env.example .env }
npm install
```

Trong `backend/.env`, đặt các biến sau cho database vừa tạo. Giữ những cấu hình local còn lại từ .env.example.

```dotenv
NODE_ENV=development
DATABASE_TYPE=postgres
DATABASE_HOST=127.0.0.1
DATABASE_PORT=55432
DATABASE_USERNAME=root
DATABASE_PASSWORD=secret
DATABASE_NAME=tricehsk_demo
DATABASE_URL=
DATABASE_SYNCHRONIZE=false
```

```powershell
npm run seed:demo -- --migrate
```

Lệnh trên chạy các migration trong repo và nạp dữ liệu mẫu. Có thể chạy lại để bổ sung các mục còn thiếu. Nếu schema đã được tạo, dùng `npm run seed:demo`. Script chỉ nhận PostgreSQL loopback với database `tricehsk_demo`. [Mã nguồn script](backend/scripts/seed-demo.cjs)

### Tài khoản demo

| Vai trò | Email | Mật khẩu | Đăng nhập |
| --- | --- | --- | --- |
| Quản trị viên | admin@demo.tricehsk.test | TriceHSK-Demo-2026! | [Trang quản trị](http://localhost:3000/signin) |
| Giáo viên | teacher@demo.tricehsk.test | TriceHSK-Demo-2026! | [Trang quản trị](http://localhost:3000/signin) |
| Học viên | student@demo.tricehsk.test | TriceHSK-Demo-2026! | [Trang học viên](http://localhost:3002/login) |

Ba tài khoản đều hoạt động và đã xác minh email. Script tạo thêm bốn từ vựng HSK 1, bộ luyện đọc **[Demo] Luyện đọc - Chào hỏi HSK 1** và đề **[Demo] Đề làm quen HSK 1**. Bộ luyện và đề dùng chung hai câu trắc nghiệm. Dùng các tài khoản này trong môi trường demo local.

Có thể kiểm tra ba bản ghi vừa tạo ngay cả khi backend chưa chạy.

```powershell
docker exec tricehsk-demo-db psql -U root -d tricehsk_demo -c "SELECT email FROM public.user WHERE email LIKE '%@demo.tricehsk.test' ORDER BY email;"
```

## 3. Chạy ứng dụng

Mở một terminal cho mỗi ứng dụng và chạy các lệnh từ thư mục gốc của repo. Thực hiện bước 2 trước khi khởi động API.

**Backend**

```powershell
cd backend
npm run start:dev
```

**Web quản trị**

```powershell
cd fe_admin/dashboard
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm install
npm run dev
```

Đặt `NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1` trong `fe_admin/dashboard/.env.local`.

**Web học viên**

```powershell
cd fe_user
if (!(Test-Path .env.local)) { Copy-Item .env.example .env.local }
npm install
npm run dev
```

Mẫu `fe_user/.env.example` có địa chỉ API và media local. Khi đổi cổng API, cập nhật `HSK_API_URL` và `NEXT_PUBLIC_HSK_MEDIA_ORIGIN` trong `.env.local`.

Luồng đăng nhập demo dùng email. Redis phục vụ ghép trận PK. SMTP phục vụ xác minh email và đặt lại mật khẩu. Google OAuth, Azure Speech, Gemini và PayOS cần cấu hình tương ứng trong các tệp môi trường local.
