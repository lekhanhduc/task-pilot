package com.javabuilder.taskpilot.exception;

import lombok.Builder;

@Builder
public record ErrorResponse(
        int code,
        String error,
        String message,
        long timestamp,
        String path
) {}
