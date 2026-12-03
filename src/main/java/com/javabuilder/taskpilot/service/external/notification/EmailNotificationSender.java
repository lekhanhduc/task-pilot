package com.javabuilder.taskpilot.service.external.notification;

import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.entity.NotificationSetting;
import com.javabuilder.taskpilot.util.NotificationUtils;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.nio.charset.StandardCharsets;

@Component
@RequiredArgsConstructor
@Slf4j(topic = "EMAIL-NOTIFICATION")
public class EmailNotificationSender implements NotificationSender {

    private final ObjectProvider<JavaMailSender> mailSenderProvider;
    private final TemplateEngine templateEngine;

    @Override
    public NotificationType getType() {
        return NotificationType.EMAIL;
    }

    @Override
    public void send(NotificationMessage message, NotificationSetting setting) {
        JavaMailSender mailSender = mailSenderProvider.getIfAvailable();
        if (mailSender == null) {
            log.warn("JavaMailSender is not configured. Skipping email notification.");
            return;
        }

        String recipientEmail = setting.getWebhookUrl();
        if (recipientEmail == null || recipientEmail.isBlank()) {
            log.warn("Email notification setting '{}' has no recipient email address configured", setting.getName());
            return;
        }

        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper messageHelper = new MimeMessageHelper(mimeMessage, true, StandardCharsets.UTF_8.name());

            messageHelper.setTo(recipientEmail);
            messageHelper.setSubject(NotificationUtils.buildSubject(NotificationType.EMAIL, message));

            Context context = new Context();
            context.setVariable("message", message);
            context.setVariable("statusText", message.isSuccess() ? "Execution Successful" : "Execution Failed");
            context.setVariable("statusBadgeColor", message.isSuccess() ? "#059669" : "#dc2626");
            context.setVariable("statusBadgeBg", message.isSuccess() ? "#ecfdf5" : "#fef2f2");
            context.setVariable("content", NotificationUtils.buildDescription(message));

            String htmlContent = templateEngine.process("email/job-notification", context);
            messageHelper.setText(htmlContent, true);

            mailSender.send(mimeMessage);
            log.info("Successfully sent email notification for Job {} to {}", message.jobId(), recipientEmail);
        } catch (Exception exception) {
            log.error("Failed to send email notification for Job {}: {}", message.jobId(), exception.getMessage());
        }
    }
}
