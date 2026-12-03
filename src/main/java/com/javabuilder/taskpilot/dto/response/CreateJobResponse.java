package com.javabuilder.taskpilot.dto.response;

import com.javabuilder.taskpilot.common.JobStatus;
import lombok.Builder;

import java.time.Instant;

@Builder
public record CreateJobResponse(
        Long id,
        String ticketKey,
        String ticketTitle,
        JobStatus status,
        Instant createdAt
) {
}
