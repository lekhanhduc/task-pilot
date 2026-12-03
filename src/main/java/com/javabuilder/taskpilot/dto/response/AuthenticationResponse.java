package com.javabuilder.taskpilot.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.javabuilder.taskpilot.common.UserRole;
import lombok.Builder;

@Builder
public record AuthenticationResponse(
        String userId,
        String accessToken,
        @JsonIgnore String refreshToken,
        UserRole role
) {}
