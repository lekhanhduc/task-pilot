package com.javabuilder.taskpilot.controller;

import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.request.CreateNotificationSettingRequest;
import com.javabuilder.taskpilot.dto.request.UpdateNotificationSettingRequest;
import com.javabuilder.taskpilot.dto.response.ApiResponse;
import com.javabuilder.taskpilot.dto.response.NotificationSettingResponse;
import com.javabuilder.taskpilot.service.NotificationSettingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/notification-settings")
public class NotificationSettingController {

    private final NotificationSettingService notificationSettingService;

    @GetMapping
    public ApiResponse<List<NotificationSettingResponse>> getAll(@AuthenticationPrincipal Jwt jwt, @RequestParam(required = false) NotificationType type) {
        var userId = jwt.getSubject();
        return ApiResponse.success(notificationSettingService.getAllSettings(userId, type));
    }

    @GetMapping("/{id}")
    public ApiResponse<NotificationSettingResponse> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var userId = jwt.getSubject();
        return ApiResponse.success(notificationSettingService.getSettingById(userId, id));
    }

    @PostMapping
    public ApiResponse<NotificationSettingResponse> create(@AuthenticationPrincipal Jwt jwt,
                                                           @RequestBody @Valid CreateNotificationSettingRequest request) {
        var userId = jwt.getSubject();
        return ApiResponse.success(notificationSettingService.createSetting(userId, request));
    }

    @PutMapping("/{id}")
    public ApiResponse<NotificationSettingResponse> update(@AuthenticationPrincipal Jwt jwt,
                                                           @PathVariable Long id,
                                                           @RequestBody @Valid UpdateNotificationSettingRequest request
    ) {
        var userId = jwt.getSubject();
        return ApiResponse.success(notificationSettingService.updateSetting(userId, id, request));
    }

    @PatchMapping("/{id}/toggle")
    public ApiResponse<NotificationSettingResponse> toggleEnabled(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var userId = jwt.getSubject();
        return ApiResponse.success(notificationSettingService.toggleEnabled(userId, id));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var userId = jwt.getSubject();
        notificationSettingService.deleteSetting(userId, id);
        return ApiResponse.success(null);
    }

    @PostMapping("/{id}/test")
    public ApiResponse<String> testNotification(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var userId = jwt.getSubject();
        notificationSettingService.testNotification(userId, id);
        return ApiResponse.success("Notification sent successfully");
    }
}
