package com.javabuilder.taskpilot.dto.response;

import lombok.Builder;

@Builder
public record UserTokenUsageResponse(
        String userId,
        String fullName,
        String email,
        String month,
        Long tokensUsedThisMonth,
        Long tokenQuotaMonthly,
        Long remainingTokens,
        double usagePercentage
) {}
