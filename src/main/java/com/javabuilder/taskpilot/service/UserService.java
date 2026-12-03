package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.dto.response.UserResponse;
import com.javabuilder.taskpilot.dto.response.UserTokenUsageResponse;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.repository.JobRepository;
import com.javabuilder.taskpilot.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final JobRepository jobRepository;

    private record MonthWindow(String label, Instant start, Instant end) {
    }

    /**
     * Returns all users with their monthly token usage and configured monthly token quota.
     */
    @PreAuthorize("hasAuthority('ADMIN')")
    @Transactional(readOnly = true)
    public List<UserResponse> getAllUsers() {
        MonthWindow monthWindow = currentMonthWindow();
        Map<String, JobRepository.UserMonthlyStats> statsByUserId = jobRepository
                .findMonthlyStatsByUser(monthWindow.start(), monthWindow.end())
                .stream()
                .collect(Collectors.toMap(JobRepository.UserMonthlyStats::getUserId, Function.identity()));

        return userRepository.findAll(Sort.by(Sort.Direction.ASC, "fullName")).stream()
                .map(user -> {
                    JobRepository.UserMonthlyStats stats = statsByUserId.get(user.getId());
                    long tokensUsed = stats != null && stats.getTokensUsed() != null ? stats.getTokensUsed() : 0L;
                    long jobsCount = stats != null && stats.getJobsCount() != null ? stats.getJobsCount() : 0L;
                    long quota = user.getTokenQuotaMonthly() != null ? user.getTokenQuotaMonthly() : 0L;

                    return UserResponse.builder()
                            .id(user.getId())
                            .fullName(user.getFullName())
                            .email(user.getEmail())
                            .role(user.getRole())
                            .status(user.getStatus())
                            .tokenQuotaMonthly(quota)
                            .tokensUsedThisMonth(tokensUsed)
                            .jobsCount(jobsCount)
                            .lastLoginAt(user.getLastLoginAt())
                            .build();
                })
                .toList();
    }

    /**
     * Returns the current month's token usage and monthly limit for the authenticated user.
     */
    @Transactional(readOnly = true)
    public UserTokenUsageResponse getMyTokenUsage(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));

        MonthWindow monthWindow = currentMonthWindow();
        Long rawUsed = jobRepository.sumMonthlyTokensByUserId(userId, monthWindow.start(), monthWindow.end());
        long tokensUsed = rawUsed != null ? rawUsed : 0L;
        long quota = user.getTokenQuotaMonthly() != null ? user.getTokenQuotaMonthly() : 0L;
        long remaining = Math.max(0L, quota - tokensUsed);
        double usagePct = quota > 0
                ? Math.round((tokensUsed * 100.0 / quota) * 100.0) / 100.0
                : 0.0;

        return UserTokenUsageResponse.builder()
                .userId(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .month(monthWindow.label())
                .tokensUsedThisMonth(tokensUsed)
                .tokenQuotaMonthly(quota)
                .remainingTokens(remaining)
                .usagePercentage(usagePct)
                .build();
    }

    private MonthWindow currentMonthWindow() {
        ZoneId zoneId = ZoneId.systemDefault();
        YearMonth currentMonth = YearMonth.now(zoneId);
        Instant start = currentMonth.atDay(1).atStartOfDay(zoneId).toInstant();
        Instant end = currentMonth.plusMonths(1).atDay(1).atStartOfDay(zoneId).toInstant();
        return new MonthWindow(currentMonth.toString(), start, end);
    }
}
