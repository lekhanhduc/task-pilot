package com.javabuilder.taskpilot.dto.request;

import com.javabuilder.taskpilot.common.NotificationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record CreateNotificationSettingRequest(
        @NotNull(message = "Notification type cannot be null")
        NotificationType type,

        @NotBlank(message = "Name cannot be blank")
        String name,

        String webhookUrl,

        boolean enabled,

        Map<String, String> extraSettings
) {
}
