package com.javabuilder.taskpilot.dto.internal;

import lombok.Builder;

@Builder
public record AgentExecutionResult(
        String summary,
        long totalInput,
        long totalOutput,
        long totalTokens
) {
}
