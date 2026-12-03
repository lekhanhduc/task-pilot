package com.javabuilder.taskpilot.dto.request;

import com.javabuilder.taskpilot.common.IntegrationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.Map;

public record CreateIntegrationSettingRequest(
        @NotNull(message = "Type cannot be null")
        IntegrationType type,

        @NotBlank
        String name,

        @NotNull
        Map<String, String> settings,

        String secret
) {
}
