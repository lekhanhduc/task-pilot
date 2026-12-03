package com.javabuilder.taskpilot.dto.internal;

import lombok.Builder;

@Builder
public record TokenUsage(
        long input,
        long output
) {
}
