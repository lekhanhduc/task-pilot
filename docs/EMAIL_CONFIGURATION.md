# Email Notification Configuration

## Overview

TaskPilot hỗ trợ gửi email notification khi job hoàn thành hoặc thất bại. Feature này là **optional** - chỉ cần config khi bạn muốn nhận thông báo qua email.

## Prerequisites

- SMTP server credentials (Gmail, Outlook, hoặc corporate email server)
- Email account với quyền gửi email qua SMTP

## Configuration

### 1. Environment Variables

Thêm vào file `.env`:

```bash
# Email Configuration (Optional)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USERNAME=your-email@gmail.com
MAIL_PASSWORD=your-app-password
```

### 2. Gmail Setup (Recommended)

**Bước 1:** Bật 2-Factor Authentication
- Truy cập: https://myaccount.google.com/security
- Enable "2-Step Verification"

**Bước 2:** Tạo App Password
- Truy cập: https://myaccount.google.com/apppasswords
- Chọn "Mail" và "Other (Custom name)"
- Nhập tên: "TaskPilot"
- Copy password và paste vào `MAIL_PASSWORD`

**Lưu ý:** Không dùng password Gmail thật, phải dùng App Password!

### 3. Outlook/Office365 Setup

```bash
MAIL_HOST=smtp.office365.com
MAIL_PORT=587
MAIL_USERNAME=your-email@outlook.com
MAIL_PASSWORD=your-password
```

### 4. Custom SMTP Server

```bash
MAIL_HOST=smtp.your-company.com
MAIL_PORT=587
MAIL_USERNAME=your-username
MAIL_PASSWORD=your-password
```

## Usage

### 1. Tạo Email Notification Setting

Truy cập Dashboard → Tab **"Thông báo"** → Chọn cấu hình **Email**

**Tạo setting mới:**
```json
{
  "name": "Job Completion Alert",
  "type": "EMAIL",
  "webhookUrl": "recipient@example.com",
  "enabled": true
}
```

**Fields:**
- `name`: Tên setting (tùy chọn)
- `type`: Phải là `EMAIL`
- `webhookUrl`: Email nhận thông báo
- `enabled`: true để bật notification

### 2. Email Template

Email sẽ có format:

**Subject:** `[TaskPilot] Job #123 - Execution Successful`

**Body:**
```
TaskPilot Job Notification

Job ID: #123
Ticket: KAN-456
Status: Execution Successful
Description: [Chi tiết job]

View details: http://localhost:3000/jobs/123
```

## Troubleshooting

### Lỗi: "JavaMailSender is not configured"

**Nguyên nhân:** Chưa config email trong `.env`

**Giải pháp:** Thêm đầy đủ 4 biến `MAIL_*` vào `.env` và restart application

### Lỗi: "Authentication failed"

**Nguyên nhân:** 
- Gmail: Chưa bật 2FA hoặc dùng password thay vì App Password
- Outlook: Sai username/password

**Giải pháp:**
- Gmail: Dùng App Password (xem bước 2)
- Kiểm tra lại username/password

### Lỗi: "Connection refused" hoặc "Timeout"

**Nguyên nhân:** 
- Sai SMTP host hoặc port
- Firewall block port 587

**Giải pháp:**
- Kiểm tra `MAIL_HOST` và `MAIL_PORT`
- Test với telnet: `telnet smtp.gmail.com 587`
- Kiểm tra firewall/antivirus

### Email không gửi được nhưng không có lỗi

**Nguyên nhân:** Notification setting chưa được tạo hoặc `enabled: false`

**Giải pháp:** 
- Vào Dashboard kiểm tra Notification Settings
- Đảm bảo có setting với `type: EMAIL` và `enabled: true`

## Security Best Practices

1. **Không commit credentials vào Git**
   - `.env` đã được thêm vào `.gitignore`
   - Dùng environment variables hoặc secrets management

2. **Dùng App Password thay vì password thật**
   - Gmail: App Passwords
   - Outlook: Tạo app-specific password

3. **Encrypt sensitive data**
   - Passwords được mã hóa trong database
   - Dùng HTTPS khi deploy production

4. **Giới hạn recipients**
   - Chỉ gửi email đến địa chỉ được approve
   - Validate email format trước khi lưu

## Optional: Disable Email Completely

Nếu không dùng email notification:

1. **Không cần config** `MAIL_*` variables
2. Code sẽ tự động skip email notification
3. Log sẽ hiển thị: `"JavaMailSender is not configured. Skipping email notification."`

Không ảnh hưởng đến các notification types khác (Webhook, Slack, etc.)

## Testing

Test email configuration:

```bash
# 1. Start application với email config
./mvnw spring-boot:run

# 2. Tạo test job
curl -X POST http://localhost:8080/api/v1/jobs \
  -H "Content-Type: application/json" \
  -d '{"ticket":"TEST-1"}'

# 3. Kiểm tra logs
# Nếu thành công: "Successfully sent email notification for Job X to..."
# Nếu thất bại: "Failed to send email notification for Job X: ..."

# 4. Kiểm tra inbox của recipient email
```

## Production Deployment

Recommended practices:

1. **Dùng dedicated SMTP server** (SendGrid, AWS SES, Mailgun)
2. **Set rate limits** để tránh spam
3. **Monitor email delivery** với tracking
4. **Implement retry logic** cho failed emails
5. **Use email templates** với branding

## References

- [Spring Boot Mail Documentation](https://docs.spring.io/spring-boot/docs/current/reference/html/messaging.html#messaging.email)
- [Gmail App Passwords](https://support.google.com/accounts/answer/185833)
- [Outlook SMTP Settings](https://support.microsoft.com/en-us/office/pop-imap-and-smtp-settings-8361e398-8af4-4e97-b147-6c6c4ac95353)
