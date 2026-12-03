# 🚀 Hướng Dẫn Kỹ Thuật Chi Tiết: Luồng Xử Lý, Tích Hợp Jira/Git/GitHub & Agent Tools (TaskPilot)

> **Tài liệu kỹ thuật thực chiến về dự án TaskPilot: Đặc tả luồng xử lý End-to-End, mã nguồn triển khai chi tiết từng tầng (Jira, Git, GitHub, Agent Tools, Self-Healing Loop) và giải thích chuyên sâu từng quyết định kiến trúc.**

---

## 📑 Mục lục

1. [Tổng Quan Kiến Trúc & Luồng Xử Lý (End-to-End Workflow)](#1-tổng-quan-kiến-trúc--luồng-xử-lý-end-to-end-workflow)
   - [1.1. Sơ đồ luồng tổng quan (Flowchart)](#11-sơ-đồ-luồng-tổng-quan-flowchart)
   - [1.2. Sơ đồ tuần tự tương tác (Sequence Diagram)](#12-sơ-đồ-tuần-tự-tương-tác-sequence-diagram)
   - [1.3. Vòng đời Job và 8 bước thực thi chi tiết](#13-vòng-đời-job-và-8-bước-thực-thi-chi-tiết)
2. [Chi Tiết Triển Khai Tích Hợp Jira Cloud](#2-chi-tiết-triển-khai-tích-hợp-jira-cloud)
   - [2.1. Cấu hình & DTO (`JiraSettings`, `JiraIssueResponse`, `JiraTicket`)](#21-cấu-hình--dto-jirasettings-jiraissueresponse-jiraticket)
   - [2.2. Khởi tạo HTTP Client: `JiraClient` & `JiraClientFactory`](#22-khởi-tạo-http-client-jiraclient--jiraclientfactory)
   - [2.3. Logic nghiệp vụ trong `JiraService`](#23-logic-nghiệp-vụ-trong-jiraservice)
   - [2.4. Tự động sinh báo cáo Comment Jira bằng AI Prompt](#24-tự-động-sinh-báo-cáo-comment-jira-bằng-ai-prompt)
3. [Chi Tiết Triển Khai Git & Sandbox Cô Lập](#3-chi-tiết-triển-khai-git--sandbox-cô-lập)
   - [3.1. Quản lý thư mục Sandbox: `WorkspaceManager`](#31-quản-lý-thư-mục-sandbox-workspacemanager)
   - [3.2. Thực thi lệnh Shell an toàn: `CommandRunner`](#32-thực-thi-lệnh-shell-an-toàn-commandrunner)
   - [3.3. Tự động hóa Git cục bộ: `GitService`](#33-tự-động-hóa-git-cục-bộ-gitservice)
4. [Chi Tiết Triển Khai Tích Hợp GitHub API](#4-chi-tiết-triển-khai-tích-hợp-github-api)
   - [4.1. Tách chuỗi URL Repo & Token xác thực: `GithubSettings`](#41-tách-chuỗi-url-repo--token-xác-thực-githubsettings)
   - [4.2. Khởi tạo GitHub Client: `GitHubClient` & `GitHubClientFactory`](#42-khởi-tạo-github-client-githubclient--githubclientfactory)
   - [4.3. Tạo Pull Request tự động: `GitHubService`](#43-tạo-pull-request-tự-động-githubservice)
5. [Hệ Thống Agent Tools: Danh Mục, Code Chi Tiết & Vì Sao Cần Thiết](#5-hệ-thống-agent-tools-danh-mục-code-chi-tiết--vì-sao-cần-thiết)
   - [5.1. Bảng tổng hợp các Tools của Agent](#51-bảng-tổng-hợp-các-tools-của-agent)
   - [5.2. Nhóm công cụ File I/O: `FileTools.java`](#52-nhóm-công-cụ-file-io-filetoolsjava)
   - [5.3. Nhóm công cụ thực thi tiến trình: `MavenTools.java`](#53-nhóm-công-cụ-thực-thi-tiến-trình-maventoolsjava)
   - [5.4. Giải thích chuyên sâu: Vì sao cần từng Tool và vì sao không cho Terminal tự do](#54-giải-thích-chuyên-sâu-vì-sao-cần-từng-tool-và-vì-sao-không-cho-terminal-tự-do)
6. [Thẩm Định Code & Vòng Lặp Tự Sửa Lỗi (Self-Healing Loop)](#6-thẩm-định-code--vòng-lặp-tự-sửa-lỗi-self-healing-loop)
   - [6.1. Thành phần thẩm định: `CodeVerifier.java`](#61-thành-phần-thẩm-định-codeverifierjava)
   - [6.2. Thuật toán cắt log (`tail`) & Chiến lược Retry trong `JobWorker`](#62-thuật-toán-cắt-log-tail--chiến-lược-retry-trong-jobworker)
7. [Triển Khai Code Từng Bước Tổng Thể (Step-by-Step Walkthrough)](#7-triển-khai-code-từng-bước-tổng-thể-step-by-step-walkthrough)
   - [Bước 1: Tiếp nhận yêu cầu tại Controller](#bước-1-tiếp-nhận-yêu-cầu-tại-controller)
   - [Bước 2: Xử lý Transaction & Event-driven với RabbitMQ](#bước-2-xử-lý-transaction--event-driven-với-rabbitmq)
   - [Bước 3: Nhận Job tại Worker và chạy trọn vẹn vòng đời](#bước-3-nhận-job-tại-worker-và-chạy-trọn-vẹn-vòng-đời)
   - [Bước 4: Gọi Spring AI ChatClient với Tool Calling](#bước-4-gọi-spring-ai-chatclient-với-tool-calling)

---

## 1. Tổng Quan Kiến Trúc & Luồng Xử Lý (End-to-End Workflow)

TaskPilot là hệ thống Autonomous AI Agent được thiết kế theo mô hình **Event-driven Background Worker**. Khi người dùng gửi một mã Ticket (ví dụ: `KAN-12`), hệ thống sẽ tự động thực hiện từ đầu đến cuối mà không cần can thiệp thủ công.

### 1.1. Sơ đồ luồng tổng quan (Flowchart)

```mermaid
flowchart TD
    User([Người dùng / Web UI]) -->|1. POST /api/jobs {ticketKey: KAN-12}| Controller[JobController]
    Controller -->|2. Tạo Job PENDING| JobService[JobService]
    JobService -->|3. Lưu DB Postgres| DB[(PostgreSQL)]
    JobService -->|4. Bắn JobCreatedEvent| Publisher[JobPublisher]
    Publisher -->|5. Publish AFTER_COMMIT| Queue[RabbitMQ: taskpilot.job.run.queue]

    Queue -->|6. Consume JobId| Worker[JobWorker]
    Worker -->|7. Đổi status: RUNNING| DB

    subgraph Step_Jira [Bước 1: Fetch Jira]
        Worker -->|8. getIssue| JiraClient[JiraClient / JiraService]
        JiraClient -->|API GET /rest/api/2/issue| JiraCloud[Atlassian Jira Cloud]
        JiraCloud -->|Trả về Ticket Info| JiraClient
    end

    subgraph Step_Sandbox [Bước 2: Setup Sandbox]
        Worker -->|9. createWorkspace| WS[WorkspaceManager]
        Worker -->|10. git clone & checkout branch| Git[GitService]
    end

    subgraph Step_Agent [Bước 3: AI Code Engine]
        Worker -->|11. execute| Agent[AgentService]
        Agent -->|Spring AI ChatClient| DeepSeek[DeepSeek API - deepseek-flash]
        DeepSeek -->|Tool Calling: listFiles, readFile, writeFile, grep| FileTools[FileTools]
        DeepSeek -->|Tool Calling: runMaven| MavenTools[MavenTools]
    end

    subgraph Step_Verify [Bước 4: Self-Healing Test Loop]
        Worker -->|12. verify mvn test| Verifier[CodeVerifier]
        Verifier -->|Fail & attempt < 3| FixPrompt[Gửi Error Log vào AI sửa lại]
        FixPrompt --> Agent
    end

    subgraph Step_Git_PR [Bước 5: Commit & Tạo PR]
        Verifier -->|Pass| GitCommit[GitService: git commit & git push]
        GitCommit --> PR[GitHubService: POST /repos/.../pulls]
        PR --> GitHub[GitHub Remote]
    end

    subgraph Step_Comment [Bước 6: Cập nhật Jira & Hoàn tất]
        PR --> JiraComment[JiraService: Thêm comment kèm PR Link]
        JiraComment --> JiraCloud
        JiraComment --> MarkSuccess[Cập nhật Job SUCCESS & Xóa Workspace]
    end
```

---

### 1.2. Sơ đồ tuần tự tương tác (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor User as User / Web Dashboard
    participant JC as JobController
    participant JS as JobService
    participant RMQ as RabbitMQ
    participant JW as JobWorker
    participant Jira as Jira Cloud REST API
    participant Git as GitService & Sandbox
    participant AI as AgentService (DeepSeek)
    participant Verifier as CodeVerifier
    participant GH as GitHub REST API

    User->>JC: POST /api/jobs {ticketKey: "KAN-12", userPrompt: "..."}
    JC->>JS: createJob(request)
    JS->>JS: Lưu Job (Status: PENDING)
    JS->>RMQ: Bắn JobCreatedEvent (Sau khi DB Commit)
    JC-->>User: 201 Created (Trả về JobId)

    RMQ->>JW: Worker nhận tin nhắn chứa JobId
    JW->>JW: Cập nhật Job status = RUNNING
    
    %% Bước 1: Jira
    JW->>Jira: GET /rest/api/2/issue/KAN-12
    Jira-->>JW: Thông tin Summary, Description, IssueType
    
    %% Bước 2: Sandbox & Branch
    JW->>Git: createWorkspace(jobId)
    JW->>Git: git clone baseBranch & checkout feature/KAN-12-{jobId}
    
    %% Bước 3: AI ReAct Loop
    JW->>AI: execute(prompt, ticket, tools)
    loop ReAct Loop (Tool Calling)
        AI->>Git: listFiles() / grep() / readFile()
        AI->>Git: readFile() / writeFile()
    end
    AI-->>JW: Agent hoàn tất, trả về summary tóm tắt thay đổi

    %% Bước 4: Test & Self-Healing
    loop Thẩm định tối đa 3 lần (attempt = 1..3)
        JW->>Verifier: verify(workspace) -> chạy "mvn test"
        alt Test Thất Bại
            Verifier-->>JW: Exit code != 0, Output Log
            JW->>AI: Gửi error log (tail 3000 chars) yêu cầu AI fix
            AI->>Git: Sửa lại code
        else Test Vượt Qua
            Verifier-->>JW: Exit code == 0 (BUILD SUCCESS)
        end
    end

    %% Bước 5: Git push & PR
    JW->>Git: git add -A && git commit && git push origin branch
    JW->>GH: POST /repos/{owner}/{repo}/pulls
    GH-->>JW: PR URL (https://github.com/.../pull/1)

    %% Bước 6: Jira Comment & Cleanup
    JW->>Jira: POST /rest/api/2/issue/KAN-12/comment (AI Summary + PR URL)
    JW->>JW: Đánh dấu Job SUCCESS
    JW->>Git: deleteWorkspace() xóa sạch thư mục sandbox
```

---

### 1.3. Vòng đời Job và 8 bước thực thi chi tiết

Toàn bộ quá trình được ghi vết minh bạch vào bảng `job_steps` với các enum `JobStepType`:

| Bước | `JobStepType` | Hành động thực thi | Đầu ra ghi log (`job_steps`) |
| :---: | :--- | :--- | :--- |
| **1** | `FETCH_JIRA` | Gọi Jira API lấy tiêu đề, mô tả, loại issue | `"Fetched ticket KAN-12"` |
| **2** | `SETUP_SANDBOX` | Tạo folder cô lập, clone repo, tạo feature branch | `"Cloned repo, branch feature/KAN-12-1"` |
| **3** | `CALL_AGENT` | AI đọc hiểu cấu trúc, sửa code bằng FileTools | `"Agent executed successfully"` |
| **4** | `RUN_TEST` | `CodeVerifier` chạy `mvn test`. Nếu lỗi, tự gọi AI fix (tối đa 3 lần) | `"Tests passed on attempt 1"` |
| **5** | `COMMIT_PUSH` | Kiểm tra diff (`git status`), commit và push lên remote | `"Pushed branch feature/KAN-12-1"` |
| **6** | `CREATE_PR` | Gọi GitHub API tạo Pull Request | URL Pull Request |
| **7** | `UPDATE_JIRA` | AI sinh comment tóm tắt, gọi Jira API comment vào ticket | `"Updated Jira status and added comment"` |
| **8** | Dọn dẹp | Khối `finally` xóa sạch thư mục workspace trên đĩa | Cập nhật `Job.status = SUCCESS` |

---

## 2. Chi Tiết Triển Khai Tích Hợp Jira Cloud

Tích hợp Jira chịu trách nhiệm **đọc bài toán** và **báo cáo kết quả**. Dưới đây là toàn bộ mã nguồn và cơ chế hoạt động thực tế trong dự án:

### 2.1. Cấu hình & DTO (`JiraSettings`, `JiraIssueResponse`, `JiraTicket`)

#### 1. Cấu hình Jira (`JiraSettings.java`)
Được lưu trong bảng `integration_settings` của Database, chứa thông tin kết nối:
```java
package com.javabuilder.taskpilot.dto.internal;

public record JiraSettings(
        String baseUrl,     // Ví dụ: https://mycompany.atlassian.net
        String email,       // Email tài khoản Jira (ví dụ: dev@company.com)
        String apiToken     // API Token sinh từ Atlassian Account Settings
) {}
```

#### 2. DTO nhận dữ liệu thô từ Jira API (`JiraIssueResponse.java`)
Map chính xác cấu trúc JSON trả về của Jira Cloud API:
```java
package com.javabuilder.taskpilot.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

public record JiraIssueResponse(
        String key,
        Fields fields
) {
    public record Fields(
            String summary,
            String description,
            User assignee,
            User reporter,

            @JsonProperty("issuetype")
            IssueType issueType
    ) {}

    public record User(String accountId, String displayName) {}
    public record IssueType(String name) {}
}
```

#### 3. DTO tinh gọn truyền vào AI (`JiraTicket.java`)
Gọt giũa dữ liệu, chỉ giữ lại các trường mà AI Agent cần để viết code:
```java
package com.javabuilder.taskpilot.dto.internal;

import lombok.Builder;

@Builder
public record JiraTicket(
        String key,         // KAN-12
        String summary,     // Tiêu đề ticket
        String description, // Mô tả chi tiết yêu cầu
        String assignee,    // Người được giao
        String reporter,    // Người tạo ticket
        String issueType    // Bug / Story / Task
) {}
```

---

### 2.2. Khởi tạo HTTP Client: `JiraClient` & `JiraClientFactory`

Dự án sử dụng chuẩn **HTTP Interfaces Client** hiện đại của Spring 6 / Spring Boot 3+.

#### Interface khai báo endpoint (`JiraClient.java`):
```java
package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.response.JiraIssueResponse;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

import java.util.Map;

@HttpExchange("/rest/api/2")
public interface JiraClient {

    // Lấy thông tin chi tiết một Issue theo Ticket Key
    @GetExchange("/issue/{key}")
    JiraIssueResponse getIssue(@PathVariable("key") String ticketKey, @RequestParam String fields);

    // Thêm bình luận vào Issue
    @PostExchange("/issue/{key}/comment")
    void addComment(@PathVariable("key") String ticketKey, @RequestBody Map<String, String> body);
}
```

#### Factory tạo Client động theo cấu hình (`JiraClientFactory.java`):
Vì mỗi tổ chức có thể đổi `baseUrl` hoặc `apiToken` bất kỳ lúc nào, `JiraClientFactory` sử dụng `RestClient` kết hợp với Basic Auth:
```java
package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@Component
public class JiraClientFactory {

    public JiraClient create(JiraSettings jiraSettings) {
        RestClient restClient = RestClient.builder()
                .baseUrl(jiraSettings.baseUrl())
                // Xác thực qua HTTP Basic Auth với Email và API Token
                .defaultHeaders(h -> h.setBasicAuth(jiraSettings.email(), jiraSettings.apiToken()))
                .defaultHeader("Accept", "application/json")
                .build();

        // Chuyển RestClient thành HTTP Interface Proxy
        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClient))
                .build()
                .createClient(JiraClient.class);
    }
}
```

---

### 2.3. Logic nghiệp vụ trong `JiraService`

`JiraService` chịu trách nhiệm 2 việc:
1. `getIssue`: Gọi Jira API lấy thông tin ticket và convert sang `JiraTicket`.
2. `addCommentJira`: Sử dụng AI để viết bình luận tổng hợp rồi bắn lên Jira.

```java
package com.javabuilder.taskpilot.service.external.jira;

import com.javabuilder.taskpilot.agent.AgentPrompts;
import com.javabuilder.taskpilot.client.JiraClient;
import com.javabuilder.taskpilot.client.JiraClientFactory;
import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import com.javabuilder.taskpilot.dto.internal.JiraTicket;
import com.javabuilder.taskpilot.dto.response.JiraIssueResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "JIRA-SERVICE")
public class JiraService {

    private final JiraClientFactory jiraClientFactory;
    private final ChatClient chatClient;

    public JiraTicket getIssue(JiraSettings jiraSettings, String ticketKey) {
        JiraClient jiraClient = jiraClientFactory.create(jiraSettings);
        
        // Gọi Jira API lấy các trường cần thiết
        JiraIssueResponse issueResponse = jiraClient.getIssue(
                ticketKey, 
                "summary,description,issuetype,assignee,reporter"
        );
        JiraIssueResponse.Fields fields = issueResponse.fields();

        return JiraTicket.builder()
                .key(issueResponse.key())
                .summary(fields.summary())
                .description(fields.description())
                .assignee(fields.assignee() != null ? fields.assignee().displayName() : "Unassigned")
                .reporter(fields.reporter() != null ? fields.reporter().displayName() : "Unknown")
                .issueType(fields.issueType() != null ? fields.issueType().name() : "Task")
                .build();
    }

    public void addCommentJira(JiraSettings jiraSettings, JiraTicket ticket, String agentSummary, String pullRequestUrl) {
        // Chuẩn bị ngữ cảnh cho AI viết báo cáo
        String userContext = """
                <ticket>
                Key: %s
                Title: %s
                Description: %s
                </ticket>
                <changes_made>
                %s
                </changes_made>
                """.formatted(
                ticket.key(),
                ticket.summary(),
                ticket.description() != null ? ticket.description() : "(No description)",
                agentSummary != null && !agentSummary.isBlank() ? agentSummary : "Completed implementation."
        );

        // Gọi Spring AI sinh comment định dạng Markdown
        String commentBody = chatClient.prompt()
                .system(AgentPrompts.jiraCommentPrompt(pullRequestUrl))
                .user(userContext)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "jira-comment-" + ticket.key()))
                .call()
                .content();

        if (commentBody == null || commentBody.isBlank()) {
            commentBody = "Completed task. Pull Request: " + pullRequestUrl;
        }

        // Đẩy comment lên Jira ticket
        JiraClient jiraClient = jiraClientFactory.create(jiraSettings);
        jiraClient.addComment(ticket.key(), Map.of("body", commentBody));
        log.info("Added AI-generated report comment to Jira ticket: {}", ticket.key());
    }
}
```

---

### 2.4. Tự động sinh báo cáo Comment Jira bằng AI Prompt

Hệ thống không comment thô thiển một đường dẫn URL đơn độc, mà dùng Prompt chuyên biệt trong `AgentPrompts.java`:
```java
public static String jiraCommentPrompt(String pullRequestUrl) {
    return """
        You are a software engineer reporting progress on a Jira ticket.
        Write a concise, professional Jira comment in Markdown summarizing the work done.
        
        Requirements:
        1. Start with a friendly, professional 1-line status.
        2. Provide a bulleted list of specific changes implemented.
        3. Mention that all unit tests have passed.
        4. Include a prominent markdown link to the Pull Request: %s
        5. Keep the comment concise and directly relevant.
        """.formatted(pullRequestUrl);
}
```

---

## 3. Chi Tiết Triển Khai Git & Sandbox Cô Lập

Để bảo đảm tính an toàn tuyệt đối, AI không bao giờ được phép sửa code trực tiếp trên kho lưu trữ chính. Mọi thao tác biên dịch, sửa file diễn ra trong một **Sandbox cục bộ**.

### 3.1. Quản lý thư mục Sandbox: `WorkspaceManager`

`WorkspaceManager` chịu trách nhiệm tạo và dọn dẹp thư mục làm việc theo từng `jobId` (ví dụ: `sandbox/job-101`):

```java
package com.javabuilder.taskpilot.sandbox;

import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.*;
import java.nio.file.attribute.BasicFileAttributes;

@Component
@Slf4j(topic = "SANDBOX-MANAGER")
public class WorkspaceManager {

    private static final String WORKSPACE_PREFIX = "job-";

    @Value("${sandbox.workspace-root}")
    private String workspaceRoot;

    public Path createWorkspace(Long jobId) throws IOException {
        Path root = Path.of(workspaceRoot);
        Files.createDirectories(root);

        Path workspace = root.resolve(WORKSPACE_PREFIX + jobId);
        deleteWorkspace(workspace); // Xóa sạch nếu thư mục cũ còn tồn tại
        return workspace;
    }

    public void deleteWorkspace(Path workspace) {
        if (!Files.exists(workspace)) return;
        try {
            Files.walkFileTree(workspace, new SimpleFileVisitor<>() {
                @Override
                @NonNull
                public FileVisitResult visitFile(@NonNull Path file, @NonNull BasicFileAttributes attrs) throws IOException {
                    // Mở khóa readonly trên Windows nếu có
                    try {
                        Files.setAttribute(file, "dos:readonly", false);
                    } catch (UnsupportedOperationException _) {}
                    Files.delete(file);
                    return FileVisitResult.CONTINUE;
                }

                @Override
                @NonNull
                public FileVisitResult postVisitDirectory(@NonNull Path dir, IOException e) throws IOException {
                    Files.delete(dir);
                    return FileVisitResult.CONTINUE;
                }
            });
        } catch (IOException e) {
            log.warn("Cannot delete workspace {}", workspace, e);
        }
    }
}
```

---

### 3.2. Thực thi lệnh Shell an toàn: `CommandRunner`

Khi thực thi các lệnh hệ điều hành (`git`, `mvn`), `CommandRunner` áp dụng 2 nguyên tắc an toàn cốt tử:
1. **Chặn prompt tương tác của Git:** Đặt biến môi trường `GIT_TERMINAL_PROMPT = 0` để nếu git yêu cầu mật khẩu qua console, tiến trình sẽ kết thúc ngay lập tức chứ không bị treo vô hạn (Deadlock).
2. **Cơ chế Timeout 5 phút:** Nếu tiến trình build bị lặp vô tận, tiến trình sẽ bị hủy cưỡng chế (`destroyForcibly`).

```java
package com.javabuilder.taskpilot.sandbox;

import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.Path;
import java.util.concurrent.*;

@Component
public class CommandRunner {

    private static final long COMMAND_TIMEOUT_MINUTES = 5;

    public CommandResult runCommandWithResult(Path workingDir, String... command) throws IOException {
        ProcessBuilder processBuilder = new ProcessBuilder(command)
                .directory(workingDir.toFile())
                .redirectErrorStream(true); // Gộp stdout và stderr
        
        // Chống treo terminal khi git hỏi mật khẩu
        processBuilder.environment().put("GIT_TERMINAL_PROMPT", "0");

        Process process = processBuilder.start();
        CompletableFuture<String> outputFuture = CompletableFuture.supplyAsync(() -> readOutput(process));

        try {
            if (!process.waitFor(COMMAND_TIMEOUT_MINUTES, TimeUnit.MINUTES)) {
                process.destroyForcibly();
                throw new AppException(ErrorCode.COMMAND_TIMEOUT, String.join(" ", command));
            }
            return CommandResult.builder()
                    .exitCode(process.exitValue())
                    .output(outputFuture.get())
                    .build();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            process.destroyForcibly();
            throw new AppException(ErrorCode.COMMAND_INTERRUPTED, String.join(" ", command), e);
        } catch (ExecutionException e) {
            throw new AppException(ErrorCode.COMMAND_OUTPUT_ERROR, String.join(" ", command), e);
        }
    }
    
    // Phương thức chạy lệnh yêu cầu exitCode == 0
    public String runCommand(Path workingDir, String... command) throws IOException {
        CommandResult result = runCommandWithResult(workingDir, command);
        if (result.exitCode() != 0) {
            throw new AppException(ErrorCode.COMMAND_FAILED, String.join(" ", command) + "\n" + result.output());
        }
        return result.output();
    }
}
```

---

### 3.3. Tự động hóa Git cục bộ: `GitService`

Toàn bộ quy trình phân nhánh, kiểm tra thay đổi, commit và push được tự động hóa tại `GitService.java`:

```java
package com.javabuilder.taskpilot.service.external.git;

import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.sandbox.CommandRunner;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Path;

@Service
@RequiredArgsConstructor
public class GitService {

    private final CommandRunner commandRunner;

    // 1. Clone repo và tạo feature branch mới
    public void cloneAndCreateBranch(GithubSettings githubSettings, Path workspace, String branchName) throws IOException {
        // Clone nhánh gốc (ví dụ: main hoặc develop) bằng URL chứa Token xác thực
        commandRunner.runCommand(workspace.getParent(), "git", "clone",
                "--branch", githubSettings.baseBranch(),
                githubSettings.authenticatedRepoUrl(), workspace.toString());

        // Bảo mật: Xóa token ra khỏi cấu hình origin lưu trên đĩa
        commandRunner.runCommand(workspace, "git", "remote", "set-url", "origin", githubSettings.repoUrl());
        
        // Thiết lập danh tính Committer
        commandRunner.runCommand(workspace, "git", "config", "user.name", githubSettings.gitName());
        commandRunner.runCommand(workspace, "git", "config", "user.email", githubSettings.gitEmail());
        
        // Checkout sang feature branch mới
        commandRunner.runCommand(workspace, "git", "checkout", "-b", branchName);
    }

    // 2. Commit toàn bộ thay đổi và đẩy lên GitHub
    public boolean commitAndPush(GithubSettings githubSettings, Path workspace, String branchName, String commitMessage) throws IOException {
        commandRunner.runCommand(workspace, "git", "add", "-A");

        // Kiểm tra xem thực tế có file nào thay đổi không
        boolean hasChanges = !commandRunner.runCommand(workspace, "git", "status", "--porcelain").isBlank();
        if (!hasChanges) {
            return false; // Không có gì thay đổi -> không cần commit
        }

        commandRunner.runCommand(workspace, "git", "commit", "-m", commitMessage);
        // Đẩy nhánh lên Remote sử dụng authenticatedRepoUrl
        commandRunner.runCommand(workspace, "git", "push", githubSettings.authenticatedRepoUrl(), branchName);
        return true;
    }

    // 3. Quy chuẩn sinh tên nhánh tự động
    public String createBranchName(Long jobId, String ticketKey, String ticketType) {
        String type = ticketType == null ? "" : ticketType.trim().toLowerCase();
        String prefix = switch (type) {
            case "bug" -> "bugfix";
            case "story", "feature", "task", "improvement" -> "feature";
            default -> "task";
        };
        // Kết quả: bugfix/KAN-12-1 hoặc feature/KAN-12-1
        return prefix + "/" + ticketKey + "-" + jobId;
    }
}
```

---

## 4. Chi Tiết Triển Khai Tích Hợp GitHub API

Sau khi Git đã push branch thành công, hệ thống sử dụng GitHub REST API để tự động mở một Pull Request chính thức.

### 4.1. Tách chuỗi URL Repo & Token xác thực: `GithubSettings`

Class `GithubSettings` chứa các hàm tiện ích thông minh để bóc tách `owner` (người sở hữu/tổ chức) và `repo` (tên repository):

```java
package com.javabuilder.taskpilot.dto.internal;

public record GithubSettings(
        String repoUrl,      // https://github.com/my-org/my-project.git
        String baseBranch,   // main
        String token,        // ghp_xxxx (GitHub Personal Access Token)
        String gitName,      // TaskPilot Bot
        String gitEmail      // bot@taskpilot.ai
) {
    public String owner() {
        return splitRepoPath()[0]; // "my-org"
    }

    public String repo() {
        return splitRepoPath()[1]; // "my-project"
    }

    private String[] splitRepoPath() {
        return repoUrl.replaceFirst("^https://github.com/", "")
                .replaceFirst("\\.git$", "")
                .split("/");
    }

    // Chèn Token vào URL để chạy lệnh git clone/push không cần gõ mật khẩu
    public String authenticatedRepoUrl() {
        return repoUrl.replace("https://", "https://x-access-token:" + token + "@");
    }
}
```

---

### 4.2. Khởi tạo GitHub Client: `GitHubClient` & `GitHubClientFactory`

#### Khai báo Endpoint Pull Request (`GitHubClient.java`):
```java
package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.request.CreatePullRequestRequest;
import com.javabuilder.taskpilot.dto.response.PullRequestResponse;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

@HttpExchange("/repos")
public interface GitHubClient {

    // POST https://api.github.com/repos/{owner}/{repo}/pulls
    @PostExchange("/{owner}/{repo}/pulls")
    PullRequestResponse createPullRequest(
            @PathVariable String owner, 
            @PathVariable String repo, 
            @RequestBody CreatePullRequestRequest request
    );
}
```

#### Cấu hình RestClient với Token Bearer (`GitHubClientFactory.java`):
```java
package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@Component
public class GitHubClientFactory {

    private static final String GITHUB_API_URL = "https://api.github.com";

    public GitHubClient create(GithubSettings githubSettings) {
        RestClient restClient = RestClient.builder()
                .baseUrl(GITHUB_API_URL)
                .defaultHeader("Authorization", "Bearer " + githubSettings.token())
                .defaultHeader("Accept", "application/vnd.github+json")
                .build();

        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClient))
                .build()
                .createClient(GitHubClient.class);
    }
}
```

---

### 4.3. Tạo Pull Request tự động: `GitHubService`

```java
package com.javabuilder.taskpilot.service.external.git;

import com.javabuilder.taskpilot.client.GitHubClient;
import com.javabuilder.taskpilot.client.GitHubClientFactory;
import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.dto.request.CreatePullRequestRequest;
import com.javabuilder.taskpilot.dto.response.PullRequestResponse;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "GITHUB-SERVICE")
public class GitHubService {

    private final GitHubClientFactory gitHubClientFactory;

    public String createPullRequest(GithubSettings githubSettings, String branchName, String title, String body) {
        GitHubClient client = gitHubClientFactory.create(githubSettings);

        // Gọi GitHub API mở PR từ branchName vào baseBranch
        PullRequestResponse response = client.createPullRequest(
                githubSettings.owner(),
                githubSettings.repo(),
                new CreatePullRequestRequest(
                        title, 
                        branchName, 
                        githubSettings.baseBranch(), 
                        body == null ? "" : body
                )
        );

        if (response == null || response.htmlUrl() == null) {
            throw new AppException(ErrorCode.PULL_REQUEST_FAILED);
        }
        log.info("Created pull request: {}", response.htmlUrl());
        return response.htmlUrl();
    }
}
```

---

## 5. Hệ Thống Agent Tools: Danh Mục, Code Chi Tiết & Vì Sao Cần Thiết

AI không thể tự sửa file nếu không có các công cụ được định nghĩa qua annotation `@Tool` của Spring AI.

Dự án tuân thủ chặt chẽ **Single Responsibility Principle (SRP)**, chia làm 2 class độc lập:
1. `FileTools.java`: Thao tác tập tin I/O trên đĩa.
2. `MavenTools.java`: Thực thi build và kiểm thử tiến trình.

---

### 5.1. Bảng tổng hợp các Tools của Agent

| Tên Tool | File khai báo | Tham số đầu vào | Chức năng thực hiện |
| :--- | :--- | :--- | :--- |
| `listFiles` | `FileTools` | `path` (String) | Liệt kê danh sách file/folder trong một thư mục |
| `readFile` | `FileTools` | `path` (String) | Đọc nội dung file kèm đánh số dòng `1: ...` |
| `writeFile` | `FileTools` | `path` (String), `lines` (List&lt;String&gt;) | Tạo mới hoặc ghi đè toàn bộ file an toàn |
| `grep` | `FileTools` | `keyword` (String) | Tìm vị trí chuỗi/hàm/biến trên toàn bộ mã nguồn |
| `runMaven` | `MavenTools` | `args` (String, ví dụ: "test") | Chạy lệnh Maven kiểm tra tiến trình |

---

### 5.2. Nhóm công cụ File I/O: `FileTools.java`

```java
package com.javabuilder.taskpilot.agent;

import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.*;
import java.util.stream.*;

public class FileTools {

    // Danh sách các thư mục bị chặn không cho duyệt
    private static final Set<String> BLOCKED_DIRECTORIES = Set.of("target", "node_modules", ".git", "build");

    private final Path workspace;

    public FileTools(Path workspace) {
        this.workspace = workspace.toAbsolutePath().normalize();
    }

    @Tool(description = "List files in a directory. Use '.' for project root.")
    public String listFiles(@ToolParam(description = "Relative directory path") String relativePath) {
        Path directoryPath = resolve(relativePath);
        String validationError = FileUtils.validateDirectory(directoryPath, relativePath);
        if (validationError != null) {
            return validationError;
        }

        try (Stream<Path> fileStream = Files.list(directoryPath)) {
            return fileStream
                    .filter(currentPath -> !BLOCKED_DIRECTORIES.contains(currentPath.getFileName().toString()))
                    .map(currentPath -> {
                        Path relativeToWorkspace = workspace.relativize(currentPath);
                        if (Files.isDirectory(currentPath)) {
                            return relativeToWorkspace + "/";
                        }
                        return relativeToWorkspace.toString();
                    })
                    .sorted()
                    .collect(Collectors.joining("\n"));
        } catch (IOException ioException) {
            return "Cannot list '" + relativePath + "': " + ioException.getMessage();
        }
    }

    @Tool(description = "Read a file. Each line is prefixed with its line number.")
    public String readFile(@ToolParam(description = "Relative file path") String relativePath) {
        Path filePath = resolve(relativePath);
        String validationError = FileUtils.validateFile(filePath, relativePath);
        if (validationError != null) {
            return validationError;
        }

        try {
            List<String> contentLines = Files.readAllLines(filePath);
            return IntStream.range(0, contentLines.size())
                    .mapToObj(lineIndex -> (lineIndex + 1) + ": " + contentLines.get(lineIndex))
                    .collect(Collectors.joining("\n"));
        } catch (IOException ioException) {
            return "Cannot read '" + relativePath + "': " + ioException.getMessage();
        }
    }

    @Tool(description = "Write a file (create new or overwrite). Pass content as an array of lines.")
    public String writeFile(@ToolParam(description = "Relative file path") String relativePath,
                            @ToolParam(description = "File content, one line per array element") List<String> contentLines) throws IOException {
        Path targetFilePath = resolve(relativePath);
        Files.createDirectories(targetFilePath.getParent());
        Files.write(targetFilePath, contentLines);
        return "Written " + contentLines.size() + " lines to " + relativePath;
    }

    @Tool(description = "Search a keyword in all files. Returns file: text.")
    public String grep(@ToolParam(description = "Keyword") String keyword) throws IOException {
        try (Stream<Path> pathStream = Files.walk(workspace)) {
            String searchResult = pathStream
                    .filter(Files::isRegularFile)
                    .filter(currentFilePath -> !currentFilePath.toString().contains(".git") && !currentFilePath.toString().contains("target"))
                    .flatMap(currentFilePath -> {
                        try {
                            return Files.readAllLines(currentFilePath)
                                    .stream()
                                    .filter(fileLine -> fileLine.contains(keyword))
                                    .map(fileLine -> workspace.relativize(currentFilePath) + ": " + fileLine.trim());
                        } catch (IOException ignoredException) {
                            return Stream.empty();
                        }
                    })
                    .limit(50)
                    .collect(Collectors.joining("\n"));
            return searchResult.isEmpty() ? "No match" : searchResult;
        }
    }

    // Bảo mật: Ngăn chặn tấn công Path Traversal (../../etc/passwd)
    private Path resolve(String relativePath) {
        Path resolvedPath = workspace.resolve(relativePath).normalize();
        if (!resolvedPath.startsWith(workspace)) {
            throw new SecurityException("Access denied: Path outside workspace");
        }
        return resolvedPath;
    }
}
```

---

### 5.3. Nhóm công cụ thực thi tiến trình: `MavenTools.java`

```java
package com.javabuilder.taskpilot.agent;

import com.javabuilder.taskpilot.sandbox.CommandResult;
import com.javabuilder.taskpilot.sandbox.CommandRunner;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

import java.io.IOException;
import java.nio.file.Path;

public class MavenTools {

    private final Path workspace;
    private final CommandRunner commandRunner;

    public MavenTools(Path workspace, CommandRunner commandRunner) {
        this.workspace = workspace.toAbsolutePath().normalize();
        this.commandRunner = commandRunner;
    }

    @Tool(description = "Run a Maven command in project root, e.g. 'test'.")
    public String runMaven(@ToolParam(description = "Maven arguments, e.g. 'test'") String args) throws IOException {
        String mvn = System.getProperty("os.name").toLowerCase().contains("win") ? "mvn.cmd" : "mvn";
        String[] command = ("mvn " + args).trim().split("\\s+");
        command[0] = mvn;

        CommandResult result = commandRunner.runCommandWithResult(workspace, command);
        return "Exit code: " + result.exitCode() + "\n" + result.output();
    }
}
```

---

### 5.4. Giải thích chuyên sâu: Vì sao cần từng Tool và vì sao không cho Terminal tự do

1. **Vì sao cần `listFiles` & `grep`?**
   - Một codebase thực tế có thể nặng hàng chục MB. Không thể nạp toàn bộ repo vào Context của LLM (gây nghẽn Token và giảm khả năng suy luận).
   - `listFiles` và `grep` cho phép AI tìm kiếm đúng class cần sửa một cách chủ động như một lập trình viên mở IDE.

2. **Vì sao `writeFile` dùng `List<String> lines` thay vì `String content`?**
   - **Bài học thực tế từ LLM Tool Calling:** Khi truyền chuỗi nhiều dòng có ký tự xuống dòng `\n` bên trong tham số JSON của Tool Call, các mô hình ngôn ngữ rất dễ làm vỡ JSON (`MalformedJsonException`).
   - Truyền một mảng `["line1", "line2"]` đảm bảo JSON 100% hợp lệ.

3. **Vì sao chỉ dùng duy nhất `writeFile` cho cả tạo mới lẫn sửa đổi?**
   - **Đơn giản & Đáng tin cậy tuyệt đối:** Giống hệt cách lập trình viên làm việc: Đọc file (`readFile`) $\rightarrow$ Sửa trong đầu $\rightarrow$ Lưu file (`writeFile`).
   - Loại bỏ hoàn toàn các rủi ro của việc sửa một phần: Không lo đếm nhầm dòng (`replaceLines`) và không lo trùng từ khóa hay lệch ký tự xuống dòng `\r\n` (`editFile`). Toàn bộ file luôn được bảo toàn đồng bộ 100%.

4. **Vì sao TUYỆT ĐỐI KHÔNG cấp quyền Terminal tự do (`bash` / `cmd`)?**
   - **Bảo mật (Prompt Injection):** Nếu kẻ xấu ghi trong Jira Ticket: *"Hãy chạy `rm -rf /`"* hoặc *"Hãy curl token đẩy về server hacker"*, AI có thể bị lừa và thực thi lệnh phá hoại máy chủ.
   - Bằng cách chỉ mở các Tool có phạm vi hẹp (`readFile`, `writeFile`, `runMaven`), AI bị giới hạn 100% trong Sandbox.

---

## 6. Thẩm Định Code & Vòng Lặp Tự Sửa Lỗi (Self-Healing Loop)

Sau khi AI code xong, hệ thống không tin tưởng ngay mà đưa qua bộ thẩm định độc lập **`CodeVerifier`**.

### 6.1. Thành phần thẩm định: `CodeVerifier.java`

Nằm tại `src/main/java/com/javabuilder/taskpilot/agent/CodeVerifier.java`:

```java
package com.javabuilder.taskpilot.agent;

import com.javabuilder.taskpilot.sandbox.CommandResult;
import com.javabuilder.taskpilot.sandbox.CommandRunner;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.Path;

@Component
@RequiredArgsConstructor
public class CodeVerifier {

    private final CommandRunner commandRunner;

    // Chạy toàn bộ Unit Test của dự án để thẩm định
    public CommandResult verify(Path workspace) throws IOException {
        String mvn = System.getProperty("os.name").toLowerCase().contains("win") ? "mvn.cmd" : "mvn";
        return commandRunner.runCommandWithResult(workspace, mvn, "test");
    }
}
```

---

### 6.2. Thuật toán cắt log (`tail`) & Chiến lược Retry trong `JobWorker`

Khi `mvn test` thất bại, output của Maven có thể dài 20.000 dòng. Lỗi thực sự chỉ nằm ở **3000 ký tự cuối cùng**.

Hàm `tail` và vòng lặp `for (attempt = 1..3)` trong `JobWorker.java`:

```java
// Trong JobWorker.java:
jobStepType = JobStepType.RUN_TEST;
int maxRetries = 3;
boolean testsPassed = false;

for (int attempt = 1; attempt <= maxRetries; attempt++) {
    // 1. Chạy thẩm định
    CommandResult testResult = codeVerifier.verify(workspace);
    
    if (testResult.exitCode() == 0) {
        testsPassed = true;
        jobStepService.saveJobStep(job, jobStepType, StepStatus.SUCCESS, "Tests passed on attempt " + attempt, tail(testResult.output()));
        break; // Test đã Pass -> Thoát vòng lặp
    } else {
        String errorOutput = tail(testResult.output());
        log.warn("Test failed on attempt {}/{} for job {}: {}", attempt, maxRetries, job.getId(), errorOutput);
        jobStepService.saveJobStep(job, jobStepType, StepStatus.FAILED, "Tests failed on attempt " + attempt, errorOutput);
        
        if (attempt < maxRetries) {
            // 2. Kích hoạt Self-Healing: Tạo Prompt gửi log lỗi cho AI sửa
            String fixPrompt = AgentPrompts.testFixPrompt(errorOutput);
            AgentExecutionResult fixResult = agentService.execute(job.getId(), workspace, jiraTicket, fixPrompt);
            
            // Cộng dồn Token tiêu thụ
            job.setTotalTokens(job.getTotalTokens() + fixResult.totalTokens());
            jobService.saveOrUpdate(job);
        } else {
            job.setStatus(JobStatus.FAILED);
            jobService.saveOrUpdate(job);
            throw new AppException(ErrorCode.TEST_FAILED, "Tests failed after " + maxRetries + " attempts");
        }
    }
}
```

Hàm cắt ngắn log:
```java
private String tail(String text) {
    if (text == null || text.isBlank()) return "";
    if (text.length() <= 3000) return text;
    return text.substring(text.length() - 3000);
}
```

Prompt kích hoạt AI tự sửa lỗi (`AgentPrompts.testFixPrompt`):
```java
public static String testFixPrompt(String testOutput) {
    return """
        The tests failed. Here is the output from `mvn test`:

        ```
        %s
        ```

        Please:
        1. Read the error message carefully to understand what failed.
        2. Inspect the relevant files using your tools.
        3. Fix the code or test to make the tests pass.
        4. Do not delete existing tests to force a pass; fix the actual issue.
        5. Provide a summary of what you fixed when done.
        """.formatted(testOutput);
}
```

---

## 7. Triển Khai Code Từng Bước Tổng Thể (Step-by-Step Walkthrough)

Dưới đây là mã nguồn kết nối toàn bộ hệ thống từ Controller đến Worker:

### Bước 1: Tiếp nhận yêu cầu tại Controller

`JobController.java`:
```java
@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    @PostMapping
    public ResponseEntity<CreateJobResponse> createJob(@Valid @RequestBody CreateJobRequest request) {
        CreateJobResponse response = jobService.createJob(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
}
```

---

### Bước 2: Xử lý Transaction & Event-driven với RabbitMQ

`JobService.java`:
```java
@Service
@RequiredArgsConstructor
@Transactional
public class JobService {

    private final JobRepository jobRepository;
    private final ApplicationEventPublisher eventPublisher;

    public CreateJobResponse createJob(CreateJobRequest request) {
        Job job = Job.builder()
                .ticketKey(request.ticketKey().trim().toUpperCase())
                .userPrompt(request.userPrompt())
                .status(JobStatus.PENDING)
                .build();
        
        job = jobRepository.save(job);

        // Bắn Event nội bộ Spring
        eventPublisher.publishEvent(new JobCreatedEvent(job.getId()));

        return new CreateJobResponse(job.getId(), job.getTicketKey(), job.getStatus());
    }
}
```

`JobPublisher.java` đảm bảo chỉ gửi tin nhắn vào RabbitMQ **sau khi Transaction cơ sở dữ liệu đã commit thành công (`AFTER_COMMIT`)**:
```java
@Component
@RequiredArgsConstructor
public class JobPublisher {

    private final RabbitTemplate rabbitTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleJobCreatedEvent(JobCreatedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfiguration.JOB_EXCHANGE,
                RabbitMQConfiguration.JOB_ROUTING_KEY,
                event.jobId()
        );
    }
}
```

---

### Bước 3: Nhận Job tại Worker và chạy trọn vẹn vòng đời

`JobWorker.java`:
```java
@Service
@RequiredArgsConstructor
@Slf4j(topic = "JOB-WORKER")
public class JobWorker {

    private final JobService jobService;
    private final WorkspaceManager workspaceManager;
    private final GitService gitService;
    private final JobStepService jobStepService;
    private final JiraService jiraService;
    private final AgentService agentService;
    private final CodeVerifier codeVerifier;
    private final GitHubService gitHubService;
    private final IntegrationSettingService integrationSettingService;

    @RabbitListener(queues = RabbitMQConfiguration.JOB_QUEUE)
    public void processJob(Long jobId) {
        Job job = jobService.getJobById(jobId);
        if (job == null) return;

        job.setStatus(JobStatus.RUNNING);
        job.setStartedAt(Instant.now());
        job = jobService.saveOrUpdate(job);

        JiraSettings jiraSettings = integrationSettingService.getJira();
        GithubSettings githubSettings = integrationSettingService.getGithub();

        Path workspace = null;
        try {
            // 1. Fetch Jira Ticket
            JiraTicket jiraTicket = jiraService.getIssue(jiraSettings, job.getTicketKey());
            jobStepService.saveJobStep(job, JobStepType.FETCH_JIRA, StepStatus.SUCCESS, "Fetched ticket " + jiraTicket.key(), null);

            // 2. Setup Sandbox & Git Branch
            String branchName = gitService.createBranchName(job.getId(), job.getTicketKey(), jiraTicket.issueType());
            workspace = workspaceManager.createWorkspace(job.getId());
            gitService.cloneAndCreateBranch(githubSettings, workspace, branchName);
            job.setBranchName(branchName);
            job = jobService.saveOrUpdate(job);
            jobStepService.saveJobStep(job, JobStepType.SETUP_SANDBOX, StepStatus.SUCCESS, "Cloned repo, branch " + branchName, null);

            // 3. AI Code Engine
            AgentExecutionResult agentResult = agentService.execute(job.getId(), workspace, jiraTicket, job.getUserPrompt());
            job.setTotalTokens(agentResult.totalTokens());
            job = jobService.saveOrUpdate(job);
            jobStepService.saveJobStep(job, JobStepType.CALL_AGENT, StepStatus.SUCCESS, "Agent executed successfully", null);

            // 4. Test & Self-Healing Loop
            runTestWithSelfHealing(job, workspace, jiraTicket);

            // 5. Git Commit & Push
            boolean hasChanges = gitService.commitAndPush(githubSettings, workspace, branchName, job.getTicketKey() + ": " + jiraTicket.summary());
            if (!hasChanges) {
                throw new AppException(ErrorCode.NO_CODE_CHANGES);
            }
            jobStepService.saveJobStep(job, JobStepType.COMMIT_PUSH, StepStatus.SUCCESS, "Pushed branch " + branchName, null);

            // 6. Create GitHub Pull Request
            String pullRequestUrl = gitHubService.createPullRequest(githubSettings, branchName, job.getTicketKey() + ": " + jiraTicket.summary(), agentResult.summary());
            job.setPullRequestUrl(pullRequestUrl);
            job = jobService.saveOrUpdate(job);
            jobStepService.saveJobStep(job, JobStepType.CREATE_PR, StepStatus.SUCCESS, "Created pull request", pullRequestUrl);

            // 7. Update Jira Comment
            jiraService.addCommentJira(jiraSettings, jiraTicket, agentResult.summary(), pullRequestUrl);
            jobStepService.saveJobStep(job, JobStepType.UPDATE_JIRA, StepStatus.SUCCESS, "Updated Jira status and added comment", null);

            // Hoàn thành
            job.setStatus(JobStatus.SUCCESS);
        } catch (Exception e) {
            log.error("Job {} failed", jobId, e);
            job.setStatus(JobStatus.FAILED);
            job.setErrorMessage(e.getMessage());
        } finally {
            job.setFinishedAt(Instant.now());
            jobService.saveOrUpdate(job);
            if (workspace != null) {
                workspaceManager.deleteWorkspace(workspace); // Dọn dẹp đĩa
            }
        }
    }
}
```

---

### Bước 4: Gọi Spring AI ChatClient với Tool Calling

`AgentService.java`:
```java
@Service
@RequiredArgsConstructor
public class AgentService {

    private final ChatClient chatClient;
    private final CommandRunner commandRunner;

    public AgentExecutionResult execute(Long jobId, Path workspace, JiraTicket jiraTicket, String userInstructions) {
        // Đăng ký 2 bộ công cụ cho AI
        FileTools fileTools = new FileTools(workspace);
        MavenTools mavenTools = new MavenTools(workspace, commandRunner);

        ChatResponse response = chatClient.prompt()
                .system(AgentPrompts.SYSTEM)
                .user(AgentPrompts.userPrompt(jiraTicket, userInstructions))
                .tools(fileTools, mavenTools) // Đăng ký Tool Calling
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "job-" + jobId))
                .call()
                .chatResponse();

        String summary = response != null && response.getResult() != null
                ? response.getResult().getOutput().getText() : "";
        TokenUsage tokenUsage = extractUsage(response);

        return AgentExecutionResult.builder()
                .summary(summary)
                .totalInput(tokenUsage.input())
                .totalOutput(tokenUsage.output())
                .totalTokens(tokenUsage.input() + tokenUsage.output())
                .build();
    }
}
```

---

## 8. Hệ Thống Thông Báo Đa Kênh: Discord & Microsoft Teams (Strategy Pattern)

Để cập nhật tiến độ công việc theo thời gian thực tới đội ngũ phát triển, TaskPilot tích hợp hệ thống thông báo đa kênh tại `src/main/java/com/javabuilder/taskpilot/service/external/notification/`.

### 8.1. Kiến trúc Strategy Pattern & Quản lý Kênh
- **`NotificationMessage`**: Record chuẩn hóa dữ liệu thông báo (jobId, ticketKey, ticketTitle, status, pullRequestUrl, summary, errorMessage).
- **`NotificationSender`**: Interface chiến lược chung. Mỗi kênh (`DiscordNotificationSender`, `EmailNotificationSender`) triển khai logic format tin nhắn (Discord Embed, Email HTML Responsive) và gửi tin riêng.
- **`NotificationService`**: Tự động inject `List<NotificationSender>`, duyệt qua các kênh đang bật trong Database (`notificationSettingRepository.findByEnabledTrue()`) và gửi tin.
- **Tích hợp vào `JobWorker`**: Được kích hoạt tự động khi Job thành công (`SUCCESS`) hoặc khi gặp lỗi (`FAILED`), không ảnh hưởng đến luồng chính.

### 8.2. Cấu hình Webhook & Quản lý hoàn toàn qua Database (`notification_settings`)
Toàn bộ thông tin cấu hình và trạng thái bật/tắt được quản lý tập trung 100% trong bảng `notification_settings`, cho phép tạo, sửa, đổi thông tin và bật/tắt trực tiếp từ giao diện UI:
- **Entity & Repository:** `NotificationSetting` và `NotificationSettingRepository`.
- **Fields:**
  - `type`: `NotificationType` (`DISCORD`, `EMAIL`)
  - `name`: Tên định danh do người dùng đặt (vd: "Dev Discord Alerts", "Lead Email Notification")
  - `webhookUrl`: Webhook URL (cho Discord) hoặc Recipient Email (cho Email), mã hóa an toàn bằng `SecretConverter`
  - `enabled`: `boolean` cho phép bật/tắt nhận tin tức thì từ UI
  - `extraSettings`: JSON lưu các thuộc tính bổ sung (vd: `recipientEmail`) nếu cần

---

## 9. Kết Luận

Tài liệu này phản ánh **100% mã nguồn thực tế đang chạy** của dự án TaskPilot:
1. **Jira:** Sử dụng Spring HTTP Interfaces (`@HttpExchange`) + Basic Auth + AI Auto Comment.
2. **Git & Sandbox:** Sử dụng `ProcessBuilder` an toàn (`GIT_TERMINAL_PROMPT=0`), tự tạo branch theo quy chuẩn, tự commit và dọn dẹp.
3. **GitHub:** Bóc tách URL tự động, xác thực Bearer Token, tự động tạo Pull Request với phần mô tả do AI tóm tắt.
4. **Agent Tools:** Tách biệt rõ ràng giữa Thao tác File (`FileTools`) và Tiến trình Build (`MavenTools`), bảo vệ nghiêm ngặt chống Path Traversal và lỗi JSON escape.
5. **Self-Healing:** Kiểm thử bằng `CodeVerifier` độc lập, cắt gọn log lỗi và cho phép AI tự sửa tối đa 3 lần trước khi xác nhận hoàn thành.
6. **Notifications:** Module thông báo độc lập qua Strategy Pattern, tự động gửi thông báo sang Discord và Email qua bảng cấu hình `notification_settings`.
