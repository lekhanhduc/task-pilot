package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.JobStatus;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.util.NotificationUtils;
import org.junit.jupiter.api.Test;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import static org.junit.jupiter.api.Assertions.*;

class NotificationTemplateAndServiceTest {

    @Test
    void emailTemplate_shouldRenderSuccessAndFailedWithoutFlexLayout() {
        ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
        resolver.setPrefix("templates/");
        resolver.setSuffix(".html");
        resolver.setTemplateMode("HTML");
        resolver.setCharacterEncoding("UTF-8");

        SpringTemplateEngine engine = new SpringTemplateEngine();
        engine.setTemplateResolver(resolver);

        NotificationMessage successMsg = NotificationMessage.builder()
                .jobId(9L)
                .ticketKey("JB-7")
                .ticketTitle("Refactor exception handling")
                .status(JobStatus.SUCCESS)
                .pullRequestUrl("https://github.com/org/repo/pull/12")
                .summary("Updated ErrorCode and AppException.")
                .build();

        Context successCtx = new Context();
        successCtx.setVariable("message", successMsg);
        successCtx.setVariable("statusText", "Execution Successful");
        successCtx.setVariable("statusBadgeColor", "#059669");
        successCtx.setVariable("statusBadgeBg", "#ecfdf5");
        successCtx.setVariable("content", NotificationUtils.buildDescription(successMsg));

        String successHtml = engine.process("email/job-notification", successCtx);
        assertTrue(successHtml.contains("JB-7"));
        assertTrue(successHtml.contains("View Pull Request"));
        assertTrue(successHtml.contains("Updated ErrorCode and AppException."));
        assertTrue(successHtml.contains("✓"));
        assertFalse(successHtml.contains("display: flex"));

        NotificationMessage failedMsg = NotificationMessage.builder()
                .jobId(9L)
                .ticketKey("JB-7")
                .ticketTitle(null)
                .status(JobStatus.FAILED)
                .errorMessage("Command failed: git commit")
                .build();

        Context failedCtx = new Context();
        failedCtx.setVariable("message", failedMsg);
        failedCtx.setVariable("statusText", "Execution Failed");
        failedCtx.setVariable("statusBadgeColor", "#dc2626");
        failedCtx.setVariable("statusBadgeBg", "#fef2f2");
        failedCtx.setVariable("content", NotificationUtils.buildDescription(failedMsg));

        String failedHtml = engine.process("email/job-notification", failedCtx);
        assertTrue(failedHtml.contains("Error Details"));
        assertTrue(failedHtml.contains("Command failed: git commit"));
        assertTrue(failedHtml.contains("✕"));
        assertFalse(failedHtml.contains("View Pull Request"));
    }
}
