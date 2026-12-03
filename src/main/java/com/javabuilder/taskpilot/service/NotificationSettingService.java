package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.JobStatus;
import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.request.CreateNotificationSettingRequest;
import com.javabuilder.taskpilot.dto.request.UpdateNotificationSettingRequest;
import com.javabuilder.taskpilot.dto.response.NotificationSettingResponse;
import com.javabuilder.taskpilot.entity.NotificationSetting;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.repository.NotificationSettingRepository;
import com.javabuilder.taskpilot.repository.UserRepository;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.service.external.notification.NotificationSender;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationSettingService {

    private final NotificationSettingRepository notificationSettingRepository;
    private final UserRepository userRepository;
    private final List<NotificationSender> senders;

    @Transactional(readOnly = true)
    public List<NotificationSettingResponse> getAllSettings(String userId, NotificationType type) {
        List<NotificationSetting> settings = (type != null)
                ? notificationSettingRepository.findAllByUserIdAndTypeOrderByIdAsc(userId, type)
                : notificationSettingRepository.findAllByUserIdOrderByIdAsc(userId);

        return settings.stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public NotificationSettingResponse getSettingById(String userId, Long id) {
        NotificationSetting setting = findOwnedSetting(id, userId);
        return toResponse(setting);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional
    public NotificationSettingResponse createSetting(String userId, CreateNotificationSettingRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        NotificationSetting setting = NotificationSetting.builder()
                .user(user)
                .type(request.type())
                .name(request.name())
                .webhookUrl(request.webhookUrl())
                .enabled(request.enabled())
                .extraSettings(request.extraSettings() != null ? request.extraSettings() : Map.of())
                .build();

        NotificationSetting savedSetting = notificationSettingRepository.save(setting);
        return toResponse(savedSetting);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional
    public NotificationSettingResponse updateSetting(String userId, Long id, UpdateNotificationSettingRequest request) {
        NotificationSetting setting = findOwnedSetting(id, userId);

        setting.setType(request.type());
        setting.setName(request.name());
        if (request.webhookUrl() != null && !request.webhookUrl().isBlank()) {
            setting.setWebhookUrl(request.webhookUrl());
        }
        setting.setEnabled(request.enabled());
        if (request.extraSettings() != null) {
            setting.setExtraSettings(request.extraSettings());
        }

        NotificationSetting updatedSetting = notificationSettingRepository.save(setting);
        return toResponse(updatedSetting);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional
    public NotificationSettingResponse toggleEnabled(String userId, Long id) {
        NotificationSetting setting = findOwnedSetting(id, userId);

        setting.setEnabled(!setting.isEnabled());
        NotificationSetting updatedSetting = notificationSettingRepository.save(setting);
        return toResponse(updatedSetting);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional
    public void deleteSetting(String userId, Long id) {
        NotificationSetting setting = findOwnedSetting(id, userId);
        notificationSettingRepository.delete(setting);
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional(readOnly = true)
    public void testNotification(String userId, Long id) {
        NotificationSetting setting = findOwnedSetting(id, userId);

        Map<NotificationType, NotificationSender> senderByType = senders.stream()
                .collect(Collectors.toMap(NotificationSender::getType, Function.identity()));

        NotificationSender sender = senderByType.get(setting.getType());
        if (sender == null) {
            throw new IllegalStateException("No sender found for notification type: " + setting.getType());
        }

        NotificationMessage testMessage = NotificationMessage.builder()
                .jobId(0L)
                .ticketKey("TEST-001")
                .ticketTitle("Test Channel Connectivity")
                .status(JobStatus.SUCCESS)
                .pullRequestUrl("https://github.com/example/repo/pull/1")
                .summary("This is an automated test notification from TaskPilot to verify channel configuration.")
                .build();

        sender.send(testMessage, setting);
    }

    private NotificationSetting findOwnedSetting(Long id, String userId) {
        return notificationSettingRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new AppException(ErrorCode.NOTIFICATION_NOT_FOUND));
    }

    private NotificationSettingResponse toResponse(NotificationSetting setting) {
        String maskedUrl = maskWebhookUrl(setting.getWebhookUrl());
        return NotificationSettingResponse.builder()
                .id(setting.getId())
                .type(setting.getType())
                .name(setting.getName())
                .webhookUrl(maskedUrl)
                .enabled(setting.isEnabled())
                .extraSettings(setting.getExtraSettings())
                .createdAt(setting.getCreatedAt())
                .updatedAt(setting.getUpdatedAt())
                .build();
    }

    private String maskWebhookUrl(String url) {
        if (url == null || url.length() <= 12) {
            return url;
        }
        return url.substring(0, 8) + "..." + url.substring(url.length() - 4);
    }
}
