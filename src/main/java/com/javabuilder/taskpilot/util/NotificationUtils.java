package com.javabuilder.taskpilot.util;

import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;

public final class NotificationUtils {

    private static final int MAX_DESCRIPTION_LENGTH = 1000;

    private NotificationUtils() {
    }

    public static String buildSubject(NotificationType notificationType, NotificationMessage message) {
        String ticket = message.ticketKey();
        return switch (notificationType) {
            case EMAIL -> ticket + ": TaskPilot execution " + (message.isSuccess() ? "completed successfully" : "failed");
            case DISCORD -> ticket + " - " + (message.isSuccess() ? "Execution Successful" : "Execution Failed");
        };
    }

    public static String buildDescription(NotificationMessage message) {
        String content = message.isSuccess() ? message.summary() : message.errorMessage();
        if (content == null || content.isBlank()) {
            return null;
        }
        return content.length() > MAX_DESCRIPTION_LENGTH
                ? content.substring(0, MAX_DESCRIPTION_LENGTH) + "..."
                : content;
    }
}
