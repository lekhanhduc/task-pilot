package com.javabuilder.taskpilot.service.external.notification;

import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.entity.NotificationSetting;
import com.javabuilder.taskpilot.repository.NotificationSettingRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "NOTIFICATION-SERVICE")
public class NotificationService {

    private final List<NotificationSender> notificationSenders;
    private final NotificationSettingRepository notificationSettingRepository;

    public void sendNotification(String userId, NotificationMessage message) {
        if (userId == null || userId.isBlank()) {
            log.debug("No userId provided for notification of job {}", message.jobId());
            return;
        }
        List<NotificationSetting> activeSettings = notificationSettingRepository.findByUserIdAndEnabledTrue(userId);
        if (activeSettings.isEmpty()) {
            log.debug("No active notification settings found for user {}", userId);
            return;
        }

        Map<NotificationType, NotificationSender> senderByType = notificationSenders.stream()
                .collect(Collectors.toMap(NotificationSender::getType, Function.identity()));

        for (NotificationSetting setting : activeSettings) {
            NotificationSender sender = senderByType.get(setting.getType());
            if (sender == null) {
                log.warn("No sender found for notification type {}", setting.getType());
                continue;
            }

            try {
                sender.send(message, setting);
            } catch (Exception exception) {
                log.warn("Failed to send notification via {} ({}): {}", setting.getType(), setting.getName(), exception.getMessage());
            }
        }
    }
}
