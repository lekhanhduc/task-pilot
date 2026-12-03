# 🚀 TaskPilot - Autonomous Software Engineering Agent

<div align="center">

![TaskPilot Logo](https://img.shields.io/badge/TaskPilot-AI%20Agent-blue?style=for-the-badge)
![Java](https://img.shields.io/badge/Java-25-orange?style=for-the-badge&logo=java)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.0-green?style=for-the-badge&logo=spring)
![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=for-the-badge&logo=next.js)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**Hệ thống AI tự động hóa toàn bộ quy trình phát triển phần mềm từ Jira Ticket đến Pull Request**

[Tính năng](#-tính-năng-chính) •
[Kiến trúc](#-kiến-trúc-hệ-thống) •
[Tech Stack](#-tech-stack) •
[Cài đặt](#-cài-đặt) •
[Luồng hoạt động](#-luồng-hoạt-động)

</div>

---

## 📋 Mục lục

- [Giới thiệu](#-giới-thiệu)
- [Tính năng chính](#-tính-năng-chính)
- [Vấn đề giải quyết](#-vấn-đề-giải-quyết)
- [Tech Stack](#-tech-stack)
- [Kiến trúc hệ thống](#-kiến-trúc-hệ-thống)
- [Integrations](#-integrations)
- [Luồng hoạt động](#-luồng-hoạt-động)
- [Cài đặt](#-cài-đặt)
- [Cấu hình](#-cấu-hình)
- [Sử dụng](#-sử-dụng)
- [Screenshots](#-screenshots)

---

## 🎯 Giới thiệu

**TaskPilot** là một **Autonomous Software Engineering Agent** - hệ thống AI tự động thực hiện toàn bộ quy trình phát triển phần mềm từ việc nhận yêu cầu đến khi tạo Pull Request.

### Điểm khác biệt

- 🤖 **100% Tự động**: Từ Jira ticket → Code → Test → Pull Request
- 🧠 **AI-Powered**: Sử dụng DeepSeek (`deepseek-flash` / `deepseek-v4-pro`) qua Anthropic-compatible API - nhanh, mạnh về coding và tối ưu chi phí với Context Caching
- 🔄 **Self-Healing**: Tự động phát hiện lỗi và sửa chữa đến khi test pass
- 🔒 **An toàn**: Sandbox cô lập, không ảnh hưởng đến môi trường production
- 📊 **Minh bạch**: Theo dõi từng bước thực thi real-time qua Web Dashboard
- 🎨 **UI/UX chuyên nghiệp**: Giao diện Next.js hiện đại, dễ sử dụng

---

## ✨ Tính năng chính

### 1. **Autonomous Code Generation**
- Tự động phân tích yêu cầu từ Jira ticket
- Hiểu cấu trúc dự án và sinh code phù hợp
- Tuân thủ coding standards và best practices

### 2. **Self-Correction Loop**
- Tự động chạy unit tests
- Phát hiện lỗi compile/test failures
- Tự động sửa lỗi và retry cho đến khi thành công
- Giới hạn số lần retry để tránh vòng lặp vô hạn

### 3. **Git Automation**
- Tự động tạo feature branch
- Commit theo chuẩn Conventional Commits
- Push code lên remote repository
- Tự động tạo Pull Request với mô tả chi tiết

### 4. **Real-time Monitoring**
- Dashboard theo dõi tiến trình thực thi
- Timeline hiển thị từng bước (horizontal flow)
- Terminal logs chi tiết
- Token usage tracking

### 5. **Multi-Integration**
- **Jira Cloud**: Lấy ticket details, cập nhật status
- **GitHub/GitLab**: Quản lý code, tạo PR
- **RabbitMQ**: Message queue cho xử lý bất đồng bộ
- **PostgreSQL**: Lưu trữ jobs, steps, chat memory

---

## 💡 Vấn đề giải quyết

### Thách thức trong phát triển phần mềm truyền thống

1. **Lặp đi lặp lại**: Developer phải làm các task mechanical như đọc ticket, tạo branch, viết boilerplate code
2. **Chờ đợi**: Delay giữa các bước (review ticket → code → test → PR)
3. **Human errors**: Quên chạy test, format code không đúng, commit message không chuẩn
4. **Overhead**: Task đơn giản vẫn tốn thời gian setup và context switching

### Giải pháp của TaskPilot

✅ **Tự động hóa 100%**: Agent làm mọi thứ từ A-Z  
✅ **Nhanh chóng**: Hoàn thành task trong vài phút  
✅ **Nhất quán**: Tuân thủ standards, không bỏ sót bước nào  
✅ **Giải phóng developer**: Focus vào việc thiết kế & ra quyết định, không phải coding manual  

---

## 🛠 Tech Stack

### Backend (Java Microservice)

| Technology | Version | Mục đích |
|------------|---------|----------|
| **Java** | 25 | Programming language |
| **Spring Boot** | 4.2.0 | Backend framework |
| **Spring AI** | 2.1.0-M1 | AI integration framework |
| **DeepSeek API** | `deepseek-flash` / `deepseek-v4-pro` | LLM cho code generation & reasoning |
| **Spring Data JPA** | 4.2.0 | ORM & Database access |
| **PostgreSQL** | 18-alpine | Relational database |
| **RabbitMQ** | 4.3.8 | Message broker |
| **Hibernate** | 6.6+ | ORM implementation |
| **Lombok** | - | Boilerplate reduction |

### Frontend (Next.js SPA)

| Technology | Version | Mục đích |
|------------|---------|----------|
| **Next.js** | 16.4.6 | React framework |
| **React** | 19.3.0 | UI library |
| **TypeScript** | 5+ | Type-safe JavaScript |
| **Tailwind CSS** | 4.3.3 | Utility-first CSS |
| **Lucide Icons** | 1.77.0 | Icon library |
| **Axios** | 1.21.1 | HTTP client |

### Infrastructure & Tools

- **Docker & Docker Compose**: Containerization
- **Git**: Version control
- **GitHub/GitLab API**: Git operations
- **Jira Cloud API**: Issue tracking integration
- **Maven**: Build tool (Java)
- **npm**: Package manager (Frontend)

---

## 🏗 Kiến trúc hệ thống

### High-Level Architecture

```mermaid
graph TB
    subgraph Client["🖥️ CLIENT LAYER"]
        WebUI["Next.js Dashboard<br/>- Job Management<br/>- Real-time Monitor<br/>- Settings UI"]
    end

    subgraph API["⚡ API INGESTION LAYER"]
        Controller["REST Controllers<br/>JobController<br/>IntegrationSettingController"]
        Service["Business Logic<br/>JobService<br/>JiraService<br/>JobPublisher"]
        
        Controller --> Service
    end

    subgraph Queue["📨 MESSAGING LAYER"]
        RabbitMQ["RabbitMQ Broker<br/>Exchange: taskpilot.job.exchange<br/>Queue: taskpilot.job.run.queue"]
    end

    subgraph Worker["🤖 AI AGENT WORKER LAYER"]
        JobWorker["JobWorker<br/>(RabbitMQ Listener)"]
        AgentService["AgentService<br/>(ReAct Loop Engine)"]
        AgentTools["AgentTools<br/>- read_file, write_file<br/>- execute_command<br/>- git operations"]
        ChatClient["Spring AI ChatClient<br/>(Anthropic-Compatible Integration)"]
        
        JobWorker --> AgentService
        AgentService --> AgentTools
        AgentService --> ChatClient
    end

    subgraph External["🌐 EXTERNAL SERVICES"]
        DeepSeek["DeepSeek API<br/>deepseek-flash / deepseek-v4-pro"]
        Jira["Jira Cloud API<br/>Issue Tracking"]
        Git["GitHub/GitLab<br/>Version Control"]
    end

    subgraph Storage["💾 PERSISTENCE LAYER"]
        DB[("PostgreSQL<br/>- jobs<br/>- job_steps<br/>- chat_memory<br/>- settings")]
    end

    WebUI -->|HTTP REST| Controller
    Service -->|Event Publish| RabbitMQ
    RabbitMQ -->|Consume| JobWorker
    
    Service -.->|Fetch Issues| Jira
    Service -->|Read/Write| DB
    
    ChatClient -->|Anthropic Messages API| DeepSeek
    AgentService -.->|Clone/Push| Git
    AgentService -->|Save Steps| DB
    
    style Client fill:#e3f2fd
    style API fill:#f3e5f5
    style Queue fill:#fff3e0
    style Worker fill:#e8f5e9
    style External fill:#fce4ec
    style Storage fill:#f1f8e9
```

### Component Responsibilities

```mermaid
flowchart LR
    subgraph Input["📥 INPUT"]
        User["User"] -->|Jira Ticket Key| UI["Web Dashboard"]
    end
    
    subgraph Processing["⚙️ PROCESSING PIPELINE"]
        UI -->|1. POST /api/jobs| API["REST API"]
        API -->|2. Fetch Issue| Jira["Jira API"]
        API -->|3. Save Job| DB1[("Database")]
        API -->|4. Publish Event| Queue["RabbitMQ"]
        Queue -->|5. Consume| Worker["AI Worker"]
        
        Worker -->|6. ReAct Loop| Agent["Agent Service"]
        Agent -->|7. Tool Calls| Tools["Agent Tools"]
        Agent -->|8. Reasoning| LLM["DeepSeek API"]
        
        Tools -->|Read/Write| Sandbox["Sandbox<br/>Workspace"]
        Tools -->|Git Ops| GitRepo["Git Remote"]
        
        Agent -->|9. Save Steps| DB2[("Database")]
    end
    
    subgraph Output["📤 OUTPUT"]
        GitRepo -->|10. Pull Request| PR["GitHub/GitLab PR"]
        DB2 -->|11. Poll Status| UI
        PR -.->|Review & Merge| User
    end
    
    style Input fill:#e3f2fd
    style Processing fill:#f3e5f5
    style Output fill:#e8f5e9
```

#### 1. **API Layer** (Spring Boot Controllers)
- Nhận HTTP requests từ frontend
- Validation & authentication
- Orchestrate business logic
- Publish events sau khi lưu DB

#### 2. **Message Broker** (RabbitMQ)
- Decouple API và Worker
- Async processing
- Load balancing
- Retry mechanism

#### 3. **AI Worker** (Autonomous Agent)
- **ReAct Loop**: Reasoning → Action → Observation
- **Tool Calling**: Execute actions (read/write files, run commands)
- **Self-correction**: Auto-retry on failures
- **Git automation**: Branch, commit, push, PR

#### 4. **Persistence** (PostgreSQL)
- Jobs: Tracking job status
- JobSteps: Audit trail từng bước
- ChatMemory: LLM conversation history
- Settings: Dynamic configuration

---

## 🔗 Integrations

### 1. **Jira Cloud Integration**

**Mục đích**: Lấy thông tin ticket và cập nhật status

**Flow**:
```
User tạo Job với Jira ticket key (VD: KAN-123)
   ↓
Backend gọi Jira REST API v3
   ↓
Lấy: summary, description, acceptance criteria, assignee
   ↓
Lưu vào database và truyền cho AI Agent
```

**API Endpoints sử dụng**:
- `GET /rest/api/3/issue/{issueKey}` - Lấy ticket details
- `POST /rest/api/3/issue/{issueKey}/comment` - Thêm comment (optional)

**Configuration**:
- Base URL: `https://your-domain.atlassian.net`
- Email: Jira account email
- API Token: Generated từ Atlassian account settings

---

### 2. **GitHub/GitLab Integration**

**Mục đích**: Quản lý source code và tạo Pull Requests

**Flow**:
```
Agent clone repo về sandbox
   ↓
Tạo feature branch từ base branch (main/develop)
   ↓
Thực hiện code changes
   ↓
Commit với Conventional Commits format
   ↓
Push branch lên remote
   ↓
Tạo Pull Request qua API
```

**GitHub API Endpoints**:
- Clone: `git clone https://github.com/{owner}/{repo}.git`
- Create PR: `POST /repos/{owner}/{repo}/pulls`

**GitLab API Endpoints**:
- Clone: `git clone https://gitlab.com/{group}/{project}.git`
- Create MR: `POST /projects/{id}/merge_requests`

**Configuration**:
- Repository URL
- Personal Access Token (PAT) với quyền: `repo`, `write:packages`
- Base branch name
- Committer name & email

---

### 3. **DeepSeek API Integration (Anthropic Format)**

**Mục đích**: AI reasoning và code generation

**Model**: `deepseek-v4-pro` *(hoặc `deepseek-flash`)*

**Features sử dụng**:
- **Messages API (`/anthropic/v1/messages`)**: Giao tiếp chuẩn Anthropic thông qua `spring-ai-starter-model-anthropic`
- **Function Calling**: Tool execution (`FileTools`, `MavenTools`)
- **System Prompts**: Hướng dẫn AI behavior
- **Chat Memory**: Context retention
- **Context Caching**: Tự động tối ưu chi phí input token lặp lại

**Flow**:
```
Agent gửi prompt + available tools đến DeepSeek API
   ↓
DeepSeek phân tích và quyết định tool nào cần gọi
   ↓
Agent execute tool → Return observation
   ↓
DeepSeek xem kết quả → Tiếp tục reasoning
   ↓
Loop cho đến khi complete hoặc max iterations
```

**Configuration**:
- Base URL: `https://api.deepseek.com/anthropic`
- Model: `deepseek-v4-pro`
- Max tokens (`16384`), temperature

---

### 4. **RabbitMQ Integration**

**Mục đích**: Message queue cho async processing

**Topology**:
```
Exchange: taskpilot.job.exchange (Topic)
   ↓
Routing Key: taskpilot.job.run
   ↓
Queue: taskpilot.job.run.queue
   ↓
Consumer: JobWorker
```

**Benefits**:
- **Decoupling**: API không block chờ agent
- **Scalability**: Có thể scale workers horizontally
- **Reliability**: Message persistence & auto-retry
- **Load balancing**: Multiple workers cùng consume

**Configuration**:
- Host, Port, Username, Password
- Exchange, Queue, Routing Key
- Prefetch count, Auto-ack

---

## 🔄 Luồng hoạt động

### End-to-End Workflow

```mermaid
flowchart TD
    Start([👤 User nhập Jira Ticket]) --> UI[📱 Next.js Dashboard]
    UI -->|POST /api/v1/jobs| API[⚡ Spring Boot API]
    
    API -->|Fetch Issue Details| Jira[📋 Jira Cloud API]
    Jira -->|Return ticket info| API
    
    API -->|Save Job<br/>status: PENDING| DB1[(💾 PostgreSQL)]
    API -->|Publish Event| Queue[📨 RabbitMQ]
    Queue -->|Consume Job ID| Worker[🤖 AI Worker]
    
    Worker -->|Update status: RUNNING| DB2[(💾 Database)]
    Worker -->|Start ReAct Loop| Agent{🧠 Agent Service}
    
    Agent -->|Send prompt + tools| LLM[☁️ DeepSeek API]
    LLM -->|Request: read_file| Tools1[🔧 Agent Tools]
    Tools1 -->|Read from sandbox| Sandbox[📁 Sandbox]
    Tools1 -->|Return content| Agent
    
    Agent -->|Send observation| LLM
    LLM -->|Request: write_file| Tools2[🔧 Agent Tools]
    Tools2 -->|Write code| Sandbox
    Tools2 -->|Return success| Agent
    
    Agent -->|Continue reasoning| LLM
    LLM -->|Request: run_tests| Tools3[🔧 Agent Tools]
    Tools3 -->|Execute tests| TestResult{🧪 Test Result}
    
    TestResult -->|✅ PASS| GitOps[🔀 Git Operations]
    TestResult -->|❌ FAIL| Retry{Retry < MAX?}
    
    Retry -->|Yes| FixCode[🔧 AI Fix Code]
    FixCode -->|Analyze errors| LLM
    Retry -->|No| Failed[❌ Job FAILED]
    
    GitOps -->|Commit & Push| GitRemote[📦 GitHub/GitLab]
    GitRemote -->|Create PR| PR[🔀 Pull Request]
    PR -->|Save PR URL| Success[✅ Job SUCCESS]
    
    Success --> DB3[(💾 Update Database)]
    Failed --> DB3
    
    DB3 -->|Poll status| UI
    UI -->|Display result| End([👤 User views PR])
    
    style Start fill:#e3f2fd
    style UI fill:#e3f2fd
    style End fill:#e8f5e9
    style Success fill:#c8e6c9
    style Failed fill:#ffcdd2
    style TestResult fill:#fff9c4
    style LLM fill:#f3e5f5
```

### Chi tiết các bước (JobStepType)

| Step | Tên | Mô tả |
|------|-----|-------|
| 1 | `FETCH_JIRA` | Lấy thông tin ticket từ Jira API |
| 2 | `SETUP_SANDBOX` | Clone repo, tạo branch, setup môi trường cô lập |
| 3 | `CALL_AGENT` | AI agent (ReAct loop) đọc/sửa code - có thể retry khi test fail |
| 4 | `RUN_TEST` | Chạy unit tests trong sandbox (`mvn test` / `verify`) |
| 5 | `COMMIT_PUSH` | Commit changes và push branch lên Git remote |
| 6 | `CREATE_PR` | Tạo Pull Request trên GitHub |
| 7 | `UPDATE_JIRA` | Thêm comment kết quả và link PR lên Jira ticket |
| 8 | `SEND_NOTIFICATION` | Gửi thông báo kết quả qua Email / Discord |

### Self-Correction Loop

```mermaid
graph LR
    Start([▶️ Start]) --> Generate[🤖 AI Generate Code]
    Generate --> Save[💾 Save to Sandbox]
    Save --> Test[🧪 Run Unit Tests]
    
    Test --> Check{📊 Test Result?}
    
    Check -->|✅ Pass| Success[✅ Success]
    Check -->|❌ Fail| Retry{🔄 Retry < MAX?}
    
    Retry -->|Yes| Analyze[🔍 Analyze Errors]
    Retry -->|No| Failed[❌ Failed]
    
    Analyze --> Fix[🔧 Fix Code]
    Fix --> Save
    
    Success --> Commit[📦 Git Commit]
    Commit --> PR[🔀 Create PR]
    PR --> End([✨ Complete])
    
    Failed --> End2([⛔ Failed])
    
    style Success fill:#e8f5e9,stroke:#4caf50,stroke-width:2px
    style Failed fill:#ffebee,stroke:#f44336,stroke-width:2px
    style Check fill:#fff9c4,stroke:#ffc107,stroke-width:2px
    style Retry fill:#fff9c4,stroke:#ffc107,stroke-width:2px
```

**Workflow Details:**

| Step | Description | Implementation |
|------|-------------|----------------|
| **1. Generate Code** | AI creates/modifies code based on requirements | `AgentTools.writeFile()` |
| **2. Save to Sandbox** | Write code changes to isolated workspace | File I/O operations |
| **3. Execute Tests** | Run unit test suite (mvn test / npm test) | `AgentTools.executeCommand()` |
| **4. Parse Results** | Analyze test output for pass/fail status | Regex matching on stdout |
| **5. All Pass** | 100% tests passed → Proceed to commit | Success path |
| **6. Has Failures** | Some tests failed → Check retry budget | Error handling path |
| **7. Analyze Errors** | AI reads error logs and stack traces | LLM reasoning with context |
| **8. Fix Code** | AI generates code fixes based on analysis | `AgentTools.editFile()` |
| **9. Retry Loop** | Return to step 2 with fixed code | Iteration with counter |
| **10. Max Retries** | Exceeded retry limit (typically 3-5) | Fail job gracefully |

**Configuration:**
- `MAX_RETRY_COUNT`: 3-5 (configurable)
- `TEST_TIMEOUT`: 300 seconds
- `ERROR_CONTEXT_LINES`: 50 (lines of error log to analyze)

---

## 📦 Cài đặt

### Prerequisites

- **Java 25** (hoặc 21+)
- **Maven 3.9+**
- **Node.js 18+** và npm
- **Docker** và Docker Compose
- **Git**
- **DeepSeek API Key** (`platform.deepseek.com`)
- **Jira Cloud** account
- **GitHub/GitLab** account

### 1. Clone Repository

```bash
git clone https://github.com/your-org/task-pilot.git
cd task-pilot
```

### 2. Start Infrastructure (Docker Compose)

```bash
docker compose up -d
```

Điều này sẽ start:
- PostgreSQL `18-alpine` (port 5432, DB `taskpilot`, `postgres`/`123456`)
- RabbitMQ `4.3.8-management` (port 5672, Management UI: 15672, `rabbitmq`/`rabbitmq`)

### 3. Configure Environment Variables

Tạo file `.env` ở root project với các biến môi trường cần thiết:

```bash
# DeepSeek API (Anthropic-compatible endpoint)
DEEPSEEK_API_KEY=sk-your-deepseek-api-key

# Base64 AES-256 key (32 bytes) để mã hóa Jira/GitHub token trong DB
ENCRYPTION_KEY=your-base64-32-byte-encryption-key

# Email Configuration (Optional - only if using EMAIL notifications)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### 4. Run Backend (chạy trước Frontend)

```bash
./mvnw spring-boot:run
```

Backend chạy tại `http://localhost:8080` (tài khoản Admin mặc định: `admin@taskpilot.dev` / `123456`).

### 5. Run Frontend (`webapp`)

```bash
cd webapp
npm i
npm run dev
```

Frontend chạy tại `http://localhost:3000`. Sau khi đăng nhập, vào tab **Cài đặt** để cấu hình Jira, GitHub Token (PAT + Git Author) và Sandbox Workspace.

> **Lưu ý**: 
> - Chi tiết cài đặt đầy đủ xem tại [SYSTEM_ARCHITECTURE_AND_WORKFLOW.md](./SYSTEM_ARCHITECTURE_AND_WORKFLOW.md)
> - Email configuration xem tại [EMAIL_CONFIGURATION.md](./EMAIL_CONFIGURATION.md)

---

## 🔐 Security & Best Practices

### 1. Credentials Management
- ✅ API tokens được mã hóa AES-GCM trong database
- ✅ Environment variables cho sensitive data
- ✅ Không commit secrets vào Git

### 2. Sandbox Isolation
- ✅ Mỗi job chạy trong workspace riêng biệt
- ✅ Auto cleanup sau khi hoàn thành
- ✅ Giới hạn quyền truy cập filesystem

### 3. AI Guardrails
- ✅ Giới hạn số lần retry (MAX_RETRY)
- ✅ Timeout cho mỗi step
- ✅ Validation input/output
- ✅ System prompts để guide AI behavior

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork repo
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Contact & Support

- **Email**: support@taskpilot.dev
- **Issues**: [GitHub Issues](https://github.com/your-org/task-pilot/issues)
- **Docs**: [Full Documentation](./docs/SYSTEM_ARCHITECTURE_AND_WORKFLOW.md)

---

<div align="center">

**Made with ❤️ by TaskPilot Team**

⭐ Star us on GitHub if you find this project useful!

</div>
