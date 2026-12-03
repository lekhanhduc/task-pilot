# 🏛️ TaskPilot - System Architecture & Diagrams

> Tài liệu đặc tả kiến trúc kỹ thuật toàn diện, sơ đồ tuần tự (Sequence Diagram), luồng hoạt động (Workflow) và vòng đời trạng thái của hệ thống **TaskPilot** sử dụng chuẩn biểu đồ **Mermaid**.

---

## 📑 Mục Lục
1. [Sơ Đồ Kiến Trúc Hệ Thống (System Architecture Diagram)](#1-sơ-đồ-kiến-trúc-hệ-thống-system-architecture-diagram)
2. [Sơ Đồ Tuần Tự Toàn Diện (End-to-End Sequence Diagram)](#2-sơ-đồ-tuần-tự-toàn-diện-end-to-end-sequence-diagram)
3. [Luồng Xử Lý AI Agent & Vòng Lặp Tự Sửa Lỗi (Agent ReAct & Self-Fix Flowchart)](#3-luồng-xử-lý-ai-agent--vòng-lặp-tự-sửa-lỗi-agent-react--self-fix-flowchart)
4. [Sơ Đồ Chuyển Đổi Trạng Thái Job (Job State Lifecycle Diagram)](#4-sơ-đồ-chuyển-đổi-trạng-thái-job-job-state-lifecycle-diagram)
5. [Sơ Đồ Thực Thể Liên Kết Cơ Sở Dữ Liệu (Database ERD Diagram)](#5-sơ-đồ-thực-thể-liên-kết-cơ-sở-dữ-liệu-database-erd-diagram)
6. [Sơ Đồ Tích Hợp RabbitMQ Topology (Event-Driven Broker Diagram)](#6-sơ-đồ-tích-hợp-rabbitmq-topology-event-driven-broker-diagram)

---

## 1. Sơ Đồ Kiến Trúc Hệ Thống (System Architecture Diagram)

Kiến trúc hệ thống được chia thành 5 tầng độc lập (Tiers) theo mô hình **Event-Driven & Microkernel**:

```mermaid
flowchart TD
    subgraph Tier1 ["1. Client & Presentation Tier"]
        UI["Next.js Web Application<br/>(Dashboard, Real-Time Step Timeline)"]
    end

    subgraph Tier2 ["2. API & Ingestion Tier (Spring Boot)"]
        JC["JobController<br/>(POST /api/jobs)"]
        JS["JobService<br/>(Transactional Orchestrator)"]
        JClient["JiraService / JiraClient<br/>(Jira REST API)"]
        JP["JobPublisher<br/>(Transactional Event Listener)"]
        
        JC --> JS
        JS --> JClient
        JS --> JP
    end

    subgraph Tier3 ["3. Messaging & Decoupling Tier"]
        Exchange["Direct Exchange:<br/>taskpilot.job.exchange"]
        Queue["Durable Queue:<br/>taskpilot.job.run.queue"]
        Exchange -->|"Routing Key: job.run"| Queue
    end

    subgraph Tier4 ["4. Worker & AI Agent Execution Tier"]
        JW["JobWorker<br/>(RabbitMQ Consumer)"]
        AS["AgentService<br/>(ReAct Orchestration Engine)"]
        ChatClient["Spring AI ChatClient<br/>(Anthropic-Compatible Advisor)"]
        
        subgraph Tools ["Agent Tooling Sandbox"]
            T1["FileExplorer Tools<br/>(listFiles, grep, readFile)"]
            T2["FileEditor Tools<br/>(editFile, createFile)"]
            T3["TestRunner Tool<br/>(mvn test)"]
            T4["GitAutomation Tool<br/>(branch, commit, push, PR)"]
        end

        JW --> AS
        AS --> ChatClient
        ChatClient --> AS
        AS --> Tools
    end

    subgraph Tier5 ["5. External Services & Database"]
        JiraCloud["Atlassian Jira Cloud<br/>(REST API v3)"]
        DeepSeek["DeepSeek API<br/>(deepseek-flash / deepseek-v4-pro)"]
        GitHost["Git Provider Remote<br/>(GitHub / GitLab API)"]
        PG[("PostgreSQL Database<br/>jobs, job_steps, chat_memory")]
    end

    UI -->|"HTTP POST /api/jobs"| JC
    JClient -->|"Fetch Ticket Context"| JiraCloud
    JiraCloud -->|"Return Ticket JSON"| JClient
    JS -->|"1. Save Initial Job"| PG
    JP -->|"2. Publish AFTER_COMMIT"| Exchange
    Queue -->|"3. Consume jobId"| JW
    ChatClient -->|"Anthropic Messages API Call"| DeepSeek
    DeepSeek -->|"Tool Call Decision"| ChatClient
    Tools -->|"Run Build & Test"| Tools
    Tools -->|"Push Branch & Open PR"| GitHost
    JW -->|"Write Step Logs & Status"| PG
    UI -.->|"Fetch Realtime Logs"| PG
```

---

## 2. Sơ Đồ Tuần Tự Chi Tiết (Sequence Diagrams)

Để tránh tình trạng quá tải chiều ngang (nhiều actors làm chữ bị thu nhỏ, khó đọc) và tối ưu độ tương phản cho cả giao diện Sáng / Tối, quy trình được chia thành **2 sơ đồ tuần tự chuyên biệt**:

### 2.1. Sơ Đồ 1: Luồng Tiếp Nhận & Điều Phối Task (Task Ingestion & Enqueue)

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer / User
    participant Web as Next.js Web UI
    participant API as Spring Boot API (JobService)
    participant Jira as Atlassian Jira Cloud
    participant DB as PostgreSQL
    participant Broker as RabbitMQ Broker

    Dev->>Web: Nhập Jira Ticket ID (vd: TP-101) & Click "Run Task"
    Web->>API: POST /api/jobs { "ticket": "TP-101" }

    Note over API,Jira: Giai đoạn 1: Lấy chi tiết ticket từ Jira
    API->>Jira: GET /rest/api/3/issue/TP-101
    Jira-->>API: Trả về { key, summary, description, issueType }

    Note over API,DB: Giai đoạn 2: Lưu Job trong DB Transaction
    API->>DB: INSERT INTO jobs (ticket_key, status='PENDING')
    API->>API: publishEvent(JobCreatedEvent(jobId))
    API-->>Web: HTTP 200 OK { jobId: 1, status: "PENDING" }
    Web-->>Dev: Chuyển hướng sang màn hình Dashboard Monitor

    Note over API,Broker: Giai đoạn 3: Bắn message vào Queue sau khi Commit DB
    API->>Broker: convertAndSend(JOB_EXCHANGE, "job.run", jobId)
```

---

### 2.2. Sơ Đồ 2: Luồng Autonomous AI Worker, Test Self-Fix & Tạo Pull Request

```mermaid
sequenceDiagram
    autonumber
    participant Broker as RabbitMQ Broker
    participant Worker as JobWorker
    participant DB as PostgreSQL
    participant Agent as AgentService (Spring AI)
    participant DeepSeek as DeepSeek API (deepseek-flash)
    participant Git as GitHub Remote API

    Note over Broker,Worker: Giai đoạn 1: Worker tiếp nhận Job
    Broker->>Worker: Consume message (jobId = 1)
    Worker->>DB: UPDATE jobs SET status = 'RUNNING'
    Worker->>DB: INSERT INTO job_steps (type='WORKSPACE_SETUP')
    Worker->>Worker: Clone repo vào /workspace/job-1 & tạo branch mới

    Note over Worker,DeepSeek: Giai đoạn 2: Vòng lặp AI ReAct (Khám phá & Sửa code)
    Worker->>Agent: executeAgent(jobId, ticketContext)
    loop AI ReAct Loop (Tool Calling)
        Agent->>DeepSeek: System Prompt + Ticket Context + Tool Definitions
        DeepSeek-->>Agent: Yêu cầu Tool Call (readFile / editFile)
        Agent->>Worker: Thực thi đọc/sửa file trong sandbox
        Worker-->>Agent: Trả về nội dung / kết quả diff code
        Agent->>DeepSeek: Gửi lại Tool Result
    end

    Note over Worker,DB: Giai đoạn 3: Tự động chạy Unit Test & Self-Fix
    Worker->>DB: INSERT INTO job_steps (type='TEST_RUN')
    Worker->>Worker: Thực thi `./mvnw test`
    alt Test Thất Bại (Build / Assertion Error)
        Worker->>DB: Ghi log lỗi test vào job_steps
        Worker->>Agent: Gửi compiler & test errors log
        Agent->>DeepSeek: Phân tích lỗi và sinh bản vá code
        DeepSeek-->>Worker: Tool Call sửa lại file code
        Worker->>Worker: Chạy lại `./mvnw test` (Pass 100%)
    end

    Note over Worker,Git: Giai đoạn 4: Commit code & Tạo Pull Request
    Worker->>DB: INSERT INTO job_steps (type='COMMIT')
    Worker->>Worker: git add . && git commit -m "feat(TP-101): implement task"
    Worker->>Git: git push origin feature/TP-101-slug
    Worker->>DB: INSERT INTO job_steps (type='PULL_REQUEST')
    Worker->>Git: POST /repos/{owner}/{repo}/pulls
    Git-->>Worker: Trả về PR URL: https://github.com/.../pull/15

    Worker->>DB: UPDATE jobs SET status='SUCCESS', pr_url='...', finished_at=NOW()
```

---

## 3. Luồng Xử Lý AI Agent & Vòng Lặp Tự Sửa Lỗi (Agent ReAct & Self-Fix Flowchart)

Luồng hoạt động nội tại của **AgentService** và **Sandbox Execution Engine**:

```mermaid
flowchart TD
    Start(["Bắt đầu xử lý Job"]) --> InitWorkspace["Tạo sandbox workspace riêng biệt<br/>/workspace/job-:id"]
    InitWorkspace --> CloneRepo["Clone source code từ Git<br/>Checkout branch: feature/:ticket"]
    CloneRepo --> BuildPrompt["Xây dựng Prompt với AgentPrompts:<br/>- System Prompt (quy tắc sandbox)<br/>- Ticket Context (dữ liệu cách ly)"]
    
    BuildPrompt --> CallLLM["Gọi DeepSeek API<br/>(deepseek-flash)"]
    
    CallLLM --> CheckResponse{"LLM phản hồi<br/>loại gì?"}
    
    CheckResponse -- "Tool Call (Đọc/Tìm code)" --> ExecReadTool["Thực thi tool: listFiles / grep / readFile"]
    ExecReadTool --> RecordStepRead["Ghi job_steps (TOOL_CALL)"]
    RecordStepRead --> ReturnToolResult["Gửi Tool Output về cho LLM"]
    ReturnToolResult --> CallLLM

    CheckResponse -- "Tool Call (Sửa/Tạo code)" --> ExecWriteTool["Thực thi tool: editFile / createFile"]
    ExecWriteTool --> RecordStepWrite["Ghi job_steps (TOOL_CALL)"]
    RecordStepWrite --> ReturnToolResult

    CheckResponse -- "Hoàn thành code<br/>(Finished Plan)" --> RunTests["Kích hoạt build tool sandbox:<br/>./mvnw test"]
    
    RunTests --> EvaluateTest{"Kết quả<br/>chạy test?"}
    
    EvaluateTest -- "FAIL (Lỗi test/compile)" --> CheckAttempts{"Số lần thử<br/>nhỏ hơn MAX_RETRIES (3)?"}
    
    CheckAttempts -- "Còn lượt thử" --> FeedErrorBack["Gửi stdout/stderr lỗi test<br/>vào ngữ cảnh hội thoại của LLM"]
    FeedErrorBack --> CallLLM
    
    CheckAttempts -- "Hết lượt thử" --> MarkFailed["Ghi nhận lỗi vào error_message<br/>Cập nhật JobStatus = FAILED"]
    MarkFailed --> EndFail(["Dừng Job với lỗi"])

    EvaluateTest -- "PASS (100% test xanh)" --> GitCommit["Tự động git commit:<br/>feat(ticket): summary"]
    GitCommit --> GitPush["git push origin feature/:ticket"]
    GitPush --> CreatePR["Gọi GitHub API mở Pull Request<br/>kèm bảng tóm tắt thay đổi & test pass"]
    CreatePR --> MarkSuccess["Cập nhật JobStatus = SUCCESS<br/>Lưu pull_request_url và finished_at"]
    MarkSuccess --> EndSuccess(["Hoàn thành Job thành công"])
```

---

## 4. Sơ Đồ Chuyển Đổi Trạng Thái Job (Job State Lifecycle Diagram)

Vòng đời chuyển trạng thái của một Job trong cơ sở dữ liệu:

```mermaid
stateDiagram-v2
    [*] --> PENDING: API tiếp nhận Jira ID & lưu Job vào DB

    PENDING --> RUNNING: JobWorker nhận message từ RabbitMQ
    
    state RUNNING {
        [*] --> SetupSandbox: Khởi tạo thư mục & clone git
        SetupSandbox --> ExploringCode: AI Agent tìm kiếm file liên quan
        ExploringCode --> EditingCode: AI Agent viết code & unit test
        EditingCode --> ExecutingTests: Chạy `./mvnw test`
        
        ExecutingTests --> FixingCode: Test fail -> AI sửa lỗi
        FixingCode --> ExecutingTests: Chạy lại test
        
        ExecutingTests --> CreatingPR: Test pass -> Push branch & tạo PR
        CreatingPR --> [*]
    }

    RUNNING --> SUCCESS: Pull Request được tạo thành công
    RUNNING --> FAILED: Lỗi runtime, Jira không tồn tại, hoặc Test fail quá giới hạn
    RUNNING --> CANCELLED: Người dùng chủ động hủy qua UI

    SUCCESS --> [*]
    FAILED --> [*]
    CANCELLED --> [*]
```

---

## 5. Sơ Đồ Thực Thể Liên Kết Cơ Sở Dữ Liệu (Database ERD Diagram)

Cấu trúc quan hệ thực thể trong cơ sở dữ liệu **PostgreSQL**:

```mermaid
erDiagram
    JOBS ||--o{ JOB_STEPS : "has many (1:N)"
    JOBS ||--o{ SPRING_AI_CHAT_MEMORY : "has chat history (1:N)"

    JOBS {
        bigint id PK "Khóa chính, tự tăng"
        varchar ticket_key "Mã ticket Jira (vd: TP-101)"
        varchar ticket_title "Tiêu đề ticket"
        varchar status "PENDING, RUNNING, SUCCESS, FAILED, CANCELLED"
        varchar branch_name "Tên git branch tạo ra"
        varchar pull_request_url "Đường link PR trên GitHub/GitLab"
        text error_message "Thông báo lỗi nếu thất bại"
        bigint total_tokens "Số token LLM đã tiêu thụ"
        timestamp started_at "Thời điểm worker bắt đầu chạy"
        timestamp finished_at "Thời điểm hoàn thành"
        timestamp created_at "Thời điểm tạo record"
        timestamp updated_at "Thời điểm cập nhật cuối"
    }

    JOB_STEPS {
        bigint id PK "Khóa chính, tự tăng"
        bigint job_id FK "Khóa ngoại tham chiếu jobs(id)"
        varchar type "JIRA_FETCH, WORKSPACE_SETUP, MODEL_REPLY, TOOL_CALL, TEST_RUN, COMMIT, PULL_REQUEST, ERROR"
        varchar summary "Tóm tắt ngắn gọn hiển thị trên Frontend timeline"
        jsonb detail "Dữ liệu JSON chi tiết (diff code, logs, tool arguments)"
        timestamp created_at "Thời điểm sinh step"
        timestamp updated_at "Thời điểm cập nhật"
    }

    SPRING_AI_CHAT_MEMORY {
        varchar conversation_id PK "Mã phiên hội thoại (job-{id})"
        text messages "Nội dung context hội thoại giữa Agent và LLM"
        timestamp created_at "Thời điểm lưu tin nhắn"
    }
```

---

## 6. Sơ Đồ Tích Hợp RabbitMQ Topology (Event-Driven Broker Diagram)

Mô hình định tuyến hàng đợi tin nhắn bất đồng bộ:

```mermaid
flowchart LR
    subgraph Publisher ["Producer"]
        JP["JobPublisher<br/>(Transactional Event Listener<br/>phase = AFTER_COMMIT)"]
    end

    subgraph RabbitMQCluster ["RabbitMQ Broker"]
        Exchange["Direct Exchange:<br/>taskpilot.job.exchange<br/>(Durable = true)"]
        
        Binding{{"Binding Rule:<br/>routingKey = 'job.run'"}}
        
        Queue["Durable Queue:<br/>taskpilot.job.run.queue<br/>(Durable = true)"]

        Exchange --> Binding
        Binding --> Queue
    end

    subgraph Consumers ["Consumers / Workers"]
        JW1["JobWorker Instance 1<br/>(@RabbitListener)"]
        JW2["JobWorker Instance 2<br/>(@RabbitListener)"]
        JWN["JobWorker Instance N<br/>(Auto-Scaled Workers)"]
    end

    JP -->|"publish message: Long jobId"| Exchange
    Queue -->|"Round-Robin Dispatch"| JW1
    Queue -->|"Round-Robin Dispatch"| JW2
    Queue -->|"Round-Robin Dispatch"| JWN
```

---

*Tài liệu kiến trúc này được định dạng theo chuẩn GitHub Flavored Markdown (GFM) và hỗ trợ render trực quan trên mọi nền tảng tương thích Mermaid (GitHub, GitLab, VS Code, Next.js).*
