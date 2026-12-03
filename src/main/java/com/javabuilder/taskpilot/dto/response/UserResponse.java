package com.javabuilder.taskpilot.dto.response;

import com.javabuilder.taskpilot.common.UserRole;
import com.javabuilder.taskpilot.common.UserStatus;
import lombok.Builder;

import java.time.Instant;

@Builder
public record UserResponse(
        String id,
        String fullName,
        String email,
        UserRole role,
        UserStatus status,
        Long tokenQuotaMonthly,
        Long tokensUsedThisMonth,
        Long jobsCount,
        Instant lastLoginAt
) {}
