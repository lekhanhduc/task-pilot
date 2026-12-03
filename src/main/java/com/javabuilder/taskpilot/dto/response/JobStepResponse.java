package com.javabuilder.taskpilot.dto.response;

import com.javabuilder.taskpilot.common.JobStepType;
import com.javabuilder.taskpilot.common.StepStatus;
import lombok.Builder;

import java.time.Instant;

@Builder
public record JobStepResponse(
        Long id,
        Long jobId,
        JobStepType jobStepType,
        String summary,
        String detail,
        StepStatus status,
        Instant startedAt,
        Instant finishedAt
) {
}
