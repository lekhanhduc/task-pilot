# TaskPilot — Autonomous Software Engineering Agent

**TaskPilot** là hệ thống AI Agent tự động hóa quy trình phát triển phần mềm từ **Jira Ticket** đến **Pull Request**: đọc thông tin ticket từ Jira Cloud, clone repository vào sandbox cô lập, phân tích & chỉnh sửa mã nguồn bằng **DeepSeek AI** (qua Spring AI Anthropic-compatible API), chạy unit test và tự động sửa lỗi nếu test thất bại, commit/push branch, mở Pull Request trên GitHub, cập nhật lại Jira và gửi thông báo kết quả qua Email / Discord.

---

## Tính năng chính

- **Pipeline tự động End-to-End 8 bước** từ Jira Ticket đến Pull Request & thông báo kết quả:

  | Bước | Stage | Mô tả |
  | :---: | :--- | :--- |
  | 1 | `FETCH_JIRA` | Lấy thông tin chi tiết Jira ticket (`key`, `summary`, `description`, `issueType`) |
  | 2 | `SETUP_SANDBOX` | Tạo workspace cô lập theo user (`user-{userId}/job-{jobId}`), clone repo và tạo feature branch |
  | 3 | `CALL_AGENT` | AI Agent (ReAct Loop với `FileTools`, `MavenTools`) đọc, phân tích và chỉnh sửa code |
  | 4 | `RUN_TEST` | Chạy unit tests trong sandbox; nếu lỗi tự động gọi AI sửa code (tối đa 3 lần) |
  | 5 | `COMMIT_PUSH` | Commit thay đổi và push feature branch lên GitHub |
  | 6 | `CREATE_PR` | Mở Pull Request trên GitHub kèm tóm tắt thay đổi của AI |
  | 7 | `UPDATE_JIRA` | Comment kết quả thực thi và link Pull Request lên Jira ticket |
  | 8 | `SEND_NOTIFICATION` | Gửi báo cáo kết quả (`SUCCESS` / `FAILED`) qua Email HTML hoặc Discord Webhook |

- **Giám sát Real-time trên Dashboard**:
  - Theo dõi **Pipeline thực thi** với hiệu ứng xoay trực quan và tự động đồng bộ mỗi 3 giây.
  - Xem log terminal chi tiết của từng bước, link Pull Request, thời gian chạy và thống kê Input / Output / Total tokens.
- **Xác thực, Phân quyền & Bảo mật**:
  - Đăng nhập bằng JWT Access Token + Refresh Token HttpOnly Cookie (`ADMIN`, `DEVELOPER`, `VIEWER`).
  - Cô lập dữ liệu (`jobs`, `job_steps`, tích hợp, thông báo) và thư mục sandbox theo từng user.
  - Mã hóa secret nhạy cảm (Jira API Token, GitHub PAT) trong PostgreSQL bằng **AES-GCM** (`ENCRYPTION_KEY`).
- **Quản trị & Theo dõi Token theo tháng**:
  - User đang đăng nhập theo dõi trực tiếp lượng token đã dùng / hạn mức tháng (`GET /api/users/me/token-usage`) trên Sidebar.
  - Admin xem tổng quan tài khoản, số job và lượng token sử dụng hàng tháng của từng thành viên (`GET /api/users`) trong tab **Quản trị**.

---

## Tech Stack

| Thành phần | Công nghệ | Phiên bản |
|---|---|---|
| **Backend** | Java, Spring Boot, Spring Security (OAuth2 Resource Server JWT) | Java 25, Spring Boot 4.2.0 |
| **AI Engine** | Spring AI (Anthropic-compatible client) + DeepSeek (`deepseek-v4-pro`) | Spring AI 2.1.0-M1 |
| **Database** | PostgreSQL | `18-alpine` |
| **Message Broker** | RabbitMQ | `4.3.8-management` |
| **Frontend** | Next.js, React, TypeScript, Tailwind CSS | Next.js 16.4.6, React 19.3 |
| **Build Tool** | Maven (có sẵn Maven Wrapper `mvnw` / `mvnw.cmd`), npm | Maven 3.9+ |

---

## Điều kiện tiên quyết (Prerequisites)

Trước khi chạy dự án, đảm bảo máy đã cài đầy đủ:

- **JDK 25** (`java -version` hiển thị Java 25)
- **Maven 3.9+** (hoặc dùng trực tiếp `./mvnw` / `.\mvnw.cmd` có sẵn trong repo)
- **Docker & Docker Compose** (để chạy PostgreSQL 18 và RabbitMQ)
- **Node.js 20+ & npm** (để chạy Frontend Next.js trong `webapp/`)
- **Git CLI** (bắt buộc để Backend clone, tạo branch, commit và push code trong sandbox)
- Tài khoản & API Key/Token:
  - **DeepSeek API Key** (`https://platform.deepseek.com`)
  - **Atlassian Jira Cloud API Token**
  - **GitHub Personal Access Token (PAT)** có quyền `repo`

---

## Hướng dẫn cài đặt & chạy dự án

### 1. Clone dự án

```bash
git clone <your-repository-url>
cd task-pilot
```

### 2. Khởi động PostgreSQL & RabbitMQ bằng Docker Compose

Chạy hạ tầng (PostgreSQL `18-alpine` và RabbitMQ `4.3.8-management`):

```bash
docker compose up -d
```

Kiểm tra các container đã `healthy` / `running`:

```bash
docker compose ps
```

Thông tin dịch vụ mặc định (khớp với `src/main/resources/application.yaml`):
- **PostgreSQL**: `localhost:5432` | Database: `taskpilot` | User: `postgres` | Password: `123456`
- **RabbitMQ**: `localhost:5672` | Management UI: `http://localhost:15672` (`rabbitmq` / `rabbitmq`)

### 3. Cấu hình biến môi trường (`.env`)

Copy file mẫu `.env.example` thành `.env` ở thư mục gốc `task-pilot/` và điền thông tin của bạn:

```bash
# Linux / macOS / Git Bash
cp .env.example .env

# Windows PowerShell
Copy-Item .env.example .env
```

Mở file `.env` và cấu hình các biến quan trọng:

```env
# Bắt buộc: DeepSeek API Key (dùng endpoint https://api.deepseek.com/anthropic)
DEEPSEEK_API_KEY=sk-your-deepseek-api-key

# Bắt buộc: Khóa AES-256 dạng Base64 (32 bytes) để mã hóa Jira/GitHub token trong DB
ENCRYPTION_KEY=your-base64-32-byte-encryption-key

# Tuỳ chọn: Cấu hình SMTP nếu bật gửi thông báo qua Email
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-gmail-app-password
```

> **Cách tạo nhanh `ENCRYPTION_KEY` (Base64 32 bytes):**
> - Linux/macOS/Git Bash: `openssl rand -base64 32`
> - Windows PowerShell: `[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))`

### 4. Chạy Backend (chạy BE trước khi mở FE)

Trên **Windows (PowerShell)**:

```powershell
.\mvnw.cmd spring-boot:run
```

Trên **Linux / macOS**:

```bash
./mvnw spring-boot:run
```

*(Hoặc mở project bằng IntelliJ IDEA và chạy `TaskPilotApplication`.)*

- Backend khởi động tại: **`http://localhost:8080`**
- Khi database còn trống, hệ thống (`AppInitializer`) tự động tạo tài khoản **ADMIN** mặc định:
  - **Email**: `admin@taskpilot.dev`
  - **Password**: `123456`

### 5. Chạy Frontend (Next.js)

Mở terminal mới tại thư mục gốc dự án:

```bash
cd webapp
npm i
npm run dev
```

- Frontend khởi động tại: **`http://localhost:3000`**

---

## Hướng dẫn Setup Jira, GitHub Token & Sandbox Workspace

Sau khi Backend và Frontend đã chạy:

1. Mở **`http://localhost:3000`** và đăng nhập bằng tài khoản mặc định: `admin@taskpilot.dev` / `123456`.
2. Vào tab **Cài đặt** ở thanh menu bên trái và điền 3 phần:
   - **Jira Cloud**:
     - `Base URL`: Ví dụ `https://your-domain.atlassian.net`
     - `Email`: Email tài khoản Atlassian Jira
     - `API Token`: Token tạo tại [Atlassian API Tokens](https://id.atlassian.com/manage-profile/security/api-tokens)
   - **GitHub**:
     - `Repository URL`: URL repo GitHub muốn AI làm việc (ví dụ `https://github.com/org/my-repo`)
     - `Base Branch`: Nhánh gốc để checkout và tạo PR (mặc định `main`)
     - `Personal Access Token (PAT)`: Token GitHub có quyền `repo` (tạo tại GitHub → Settings → Developer settings → Personal access tokens)
     - `Git Author Name` & `Git Author Email`: **Nên điền đầy đủ** (ví dụ `TaskPilot Bot` / `bot@example.com`) để Worker thực hiện `git commit` không bị lỗi thiếu git identity trong sandbox.
   - **Sandbox Workspace**:
     - Nhập đường dẫn thư mục chứa workspace tạm (ví dụ `D:\taskpilot-workspaces` hoặc `/tmp/taskpilot-workspaces`).
     - Nếu để trống, hệ thống tự động sử dụng thư mục mặc định `<java.io.tmpdir>/taskpilot-workspaces`.
     - Mỗi user/job sẽ được tách riêng trong `user-{userId}/job-{jobId}` và tự dọn sau khi hoàn thành.
3. Nhấn **Lưu Cấu Hình** rồi nhấn **Kiểm Tra Kết Nối** để đảm bảo Jira & GitHub đều hợp lệ.
4. *(Tuỳ chọn)* Vào tab **Thông báo** để bật kênh **Discord Webhook** hoặc **Email** (nếu dùng Email cần cấu hình biến `MAIL_*` ở bước 3 — xem chi tiết tại [docs/EMAIL_CONFIGURATION.md](./docs/EMAIL_CONFIGURATION.md)).
5. Quay lại **Dashboard**, nhập **Mã Ticket Jira** (ví dụ `JB-7`) và bấm **Khởi chạy AI Agent** để theo dõi quá trình xử lý real-time.

---

## Tài liệu kỹ thuật chi tiết (`docs/`)

- [docs/README.md](./docs/README.md) — Danh mục toàn bộ tài liệu kỹ thuật
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — Sơ đồ kiến trúc, Sequence, State & ERD
- [docs/SYSTEM_ARCHITECTURE_AND_WORKFLOW.md](./docs/SYSTEM_ARCHITECTURE_AND_WORKFLOW.md) — Đặc tả hệ thống & luồng xử lý chi tiết
- [docs/IMPLEMENTATION_GUIDE.md](./docs/IMPLEMENTATION_GUIDE.md) — Hướng dẫn triển khai kỹ thuật
- [docs/EMAIL_CONFIGURATION.md](./docs/EMAIL_CONFIGURATION.md) — Hướng dẫn cấu hình gửi thông báo Email SMTP
