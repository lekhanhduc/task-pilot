package com.javabuilder.taskpilot.dto.response;

import com.javabuilder.taskpilot.common.NotificationType;
import lombok.Builder;

import java.time.Instant;
import java.util.Map;

@Builder
public record NotificationSettingResponse(
        Long id,
        NotificationType type,
        String name,
        String webhookUrl,
        boolean enabled,
        Map<String, String> extraSettings,
        Instant createdAt,
        Instant updatedAt
) {
}
