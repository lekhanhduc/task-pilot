# 📚 TaskPilot Documentation

Chào mừng bạn đến với tài liệu kỹ thuật của dự án **TaskPilot**!

## 📌 Các tài liệu chính

1. [**Kiến Trúc & Biểu Đồ Kỹ Thuật (Architecture & Mermaid Diagrams)**](./ARCHITECTURE.md):
   - Sơ đồ kiến trúc 5 tầng (Client, API Ingestion, Messaging, Worker Agent, External Services).
   - Sơ đồ tuần tự End-to-End (Sequence Diagram) từ Jira → AI Coding → PR.
   - Sơ đồ luồng AI ReAct Loop & Vòng lặp tự chạy test/tự sửa lỗi (Self-Fix Loop Flowchart).
   - Sơ đồ chuyển đổi trạng thái Job (State Diagram: PENDING → RUNNING → SUCCESS/FAILED).
   - Sơ đồ cơ sở dữ liệu quan hệ (Entity-Relationship Diagram: `jobs`, `job_steps`, `chat_memory`).
   - Sơ đồ RabbitMQ Topology (Exchange, Routing Key, Queue, Workers Scaling).

2. [**Quy Trình & Đặc Tả Hệ Thống (System Architecture & Workflow)**](./SYSTEM_ARCHITECTURE_AND_WORKFLOW.md):
   - Tổng quan bài toán và giá trị mang lại.
   - Chi tiết Tech Stack (Java 25, Spring Boot 4.2, Spring AI, DeepSeek AI, Next.js).
   - Đặc tả 8 bước chi tiết (`JobStepType`).
   - AI Guardrails & Bảo mật Sandbox (phòng chống Prompt Injection, cô lập workspace, bảo vệ credentials).
   - Hướng dẫn cài đặt, cấu hình biến môi trường (`.env`), chạy Docker Compose và khởi động ứng dụng.

3. [**Hướng Dẫn Triển Khai Kỹ Thuật Chi Tiết (Implementation Guide)**](./IMPLEMENTATION_GUIDE.md):
   - Luồng hoạt động End-to-End toàn diện (Flowchart & Sequence Diagram).
   - Chi tiết tích hợp Jira Cloud API v3, Git local CLI (Sandbox), và GitHub REST API (Pull Requests).
   - Phân tích chuyên sâu hệ thống Agent Tools: Danh mục tool cần thiết, vì sao cần, chiến lược sửa file (`writeFile` vs `replaceLines`), và cơ chế bảo mật cô lập Sandbox.
   - Cơ chế vòng lặp tự sửa lỗi (Self-Healing Test Loop với giới hạn retry và trích xuất tail log lỗi).
   - Hướng dẫn triển khai code từng bước từ Bước 1 đến Bước 10 (Spring Boot 4, Spring AI, DeepSeek, RabbitMQ, Worker).
