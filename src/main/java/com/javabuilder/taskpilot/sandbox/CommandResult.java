package com.javabuilder.taskpilot.sandbox;

import lombok.Builder;

@Builder
public record CommandResult(
        int exitCode,
        String output
) {}
