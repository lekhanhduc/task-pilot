package com.javabuilder.taskpilot.dto.response;

import com.javabuilder.taskpilot.common.IntegrationType;
import lombok.Builder;

import java.time.Instant;
import java.util.Map;

@Builder
public record IntegrationSettingResponse(
        Long id,
        IntegrationType type,
        String name,
        Map<String, String> settings,
        boolean hasSecret,
        Instant createdAt
) {
}
