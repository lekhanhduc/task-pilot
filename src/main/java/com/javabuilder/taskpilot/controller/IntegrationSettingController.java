package com.javabuilder.taskpilot.controller;

import com.javabuilder.taskpilot.common.IntegrationType;
import com.javabuilder.taskpilot.dto.request.CreateIntegrationSettingRequest;
import com.javabuilder.taskpilot.dto.request.UpdateIntegrationSettingRequest;
import com.javabuilder.taskpilot.dto.response.ApiResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationSettingResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationStatusResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationVerifyResponse;
import com.javabuilder.taskpilot.service.IntegrationSettingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/integration-settings")
public class IntegrationSettingController {

    private final IntegrationSettingService integrationSettingService;

    @PostMapping
    public ApiResponse<IntegrationSettingResponse> create(@AuthenticationPrincipal Jwt jwt,
                                                          @RequestBody @Valid CreateIntegrationSettingRequest request) {
        var userId = jwt.getSubject();
        return ApiResponse.success(integrationSettingService.createIntegrationSetting(userId, request));
    }

    @GetMapping
    public ApiResponse<List<IntegrationSettingResponse>> getAll(@AuthenticationPrincipal Jwt jwt,
                                                                @RequestParam(required = false) IntegrationType type) {
        var userId = jwt.getSubject();
        return ApiResponse.success(integrationSettingService.getAllIntegrationSetting(userId, type));
    }

    @GetMapping("/status")
    public ApiResponse<IntegrationStatusResponse> getStatus(@AuthenticationPrincipal Jwt jwt) {
        var userId = jwt.getSubject();
        return ApiResponse.success(integrationSettingService.getStatus(userId));
    }

    @PostMapping("/verify")
    public ApiResponse<IntegrationVerifyResponse> verify(@AuthenticationPrincipal Jwt jwt) {
        var userId = jwt.getSubject();
        return ApiResponse.success(integrationSettingService.verifyIntegrations(userId));
    }

    @GetMapping("/{id}")
    public ApiResponse<IntegrationSettingResponse> getById(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var userId = jwt.getSubject();
        return ApiResponse.success(integrationSettingService.getIntegrationSettingById(userId, id));
    }

    @PutMapping("/{id}")
    public ApiResponse<IntegrationSettingResponse> update(@AuthenticationPrincipal Jwt jwt,
                                                          @PathVariable Long id,
                                                          @RequestBody @Valid UpdateIntegrationSettingRequest request) {
        var userId = jwt.getSubject();
        return ApiResponse.success(integrationSettingService.updateIntegrationSettingById(userId, id, request));
    }
}
