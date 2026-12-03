package com.javabuilder.taskpilot.service.external.notification;

import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.entity.NotificationSetting;

public interface NotificationSender {
    NotificationType getType();
    void send(NotificationMessage message, NotificationSetting setting);
}
