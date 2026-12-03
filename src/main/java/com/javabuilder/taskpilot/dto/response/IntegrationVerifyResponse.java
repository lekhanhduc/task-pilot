package com.javabuilder.taskpilot.dto.response;

import lombok.Builder;

@Builder
public record IntegrationVerifyResponse(
        boolean valid,
        boolean jiraValid,
        boolean githubValid,
        String jiraMessage,
        String githubMessage,
        String message
) {
}
