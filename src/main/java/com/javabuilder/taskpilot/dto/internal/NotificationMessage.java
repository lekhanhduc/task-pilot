package com.javabuilder.taskpilot.dto.internal;

import com.javabuilder.taskpilot.common.JobStatus;
import lombok.Builder;

@Builder
public record NotificationMessage(
        Long jobId,
        String ticketKey,
        String ticketTitle,
        JobStatus status,
        String pullRequestUrl,
        String summary,
        String errorMessage
) {
    public boolean isSuccess() {
        return status == JobStatus.SUCCESS;
    }

    public boolean hasPullRequestUrl() {
        return pullRequestUrl != null && !pullRequestUrl.isBlank();
    }
}
