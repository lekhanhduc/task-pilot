package com.javabuilder.taskpilot.dto.response;

import com.javabuilder.taskpilot.common.JobStatus;
import lombok.Builder;

import java.time.Instant;

@Builder
public record JobDetailResponse(
        Long id,
        String ticketKey,
        String ticketTitle,
        String ticketType,
        String userPrompt,
        JobStatus status,
        String branchName,
        String pullRequestUrl,
        String errorMessage,
        long totalTokens,
        long totalInput,
        long totalOutput,
        Instant startedAt,
        Instant finishedAt,
        Instant createdAt
) {
}
