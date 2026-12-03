package com.javabuilder.taskpilot.dto.response;

import lombok.Builder;

@Builder
public record IntrospectResponse(
        boolean valid,
        String role
) {}
