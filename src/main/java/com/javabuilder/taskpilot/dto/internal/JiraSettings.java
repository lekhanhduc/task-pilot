package com.javabuilder.taskpilot.dto.internal;

public record JiraSettings(
        String baseUrl,
        String email,
        String apiToken
) {
}
