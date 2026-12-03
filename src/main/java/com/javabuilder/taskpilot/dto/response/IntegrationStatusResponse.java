package com.javabuilder.taskpilot.dto.response;

import lombok.Builder;

import java.util.List;

@Builder
public record IntegrationStatusResponse(
        boolean ready,
        boolean jiraConfigured,
        boolean githubConfigured,
        List<String> missingIntegrations,
        String message
) {
}
