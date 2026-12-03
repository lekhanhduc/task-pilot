package com.javabuilder.taskpilot.dto.internal;

import lombok.Builder;

@Builder
public record JiraTicket(
        String key,
        String summary,
        String description,
        String issueType,
        String assignee,
        String reporter
) {
}
