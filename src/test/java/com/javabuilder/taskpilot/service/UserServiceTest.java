package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.UserRole;
import com.javabuilder.taskpilot.common.UserStatus;
import com.javabuilder.taskpilot.dto.response.UserResponse;
import com.javabuilder.taskpilot.dto.response.UserTokenUsageResponse;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.repository.JobRepository;
import com.javabuilder.taskpilot.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private JobRepository jobRepository;

    @InjectMocks
    private UserService userService;

    @Test
    void getAllUsers_shouldIncludeMonthlyTokensUsedAndQuota() {
        User admin = User.builder()
                .id("u-1")
                .fullName("Admin User")
                .email("admin@taskpilot.dev")
                .role(UserRole.ADMIN)
                .status(UserStatus.ACTIVE)
                .tokenQuotaMonthly(10_000_000L)
                .lastLoginAt(Instant.now())
                .build();

        User dev = User.builder()
                .id("u-2")
                .fullName("Dev User")
                .email("dev@taskpilot.dev")
                .role(UserRole.DEVELOPER)
                .status(UserStatus.ACTIVE)
                .tokenQuotaMonthly(5_000_000L)
                .build();

        JobRepository.UserMonthlyStats adminStats = new JobRepository.UserMonthlyStats() {
            @Override
            public String getUserId() { return "u-1"; }
            @Override
            public Long getTokensUsed() { return 250_000L; }
            @Override
            public Long getJobsCount() { return 4L; }
        };

        when(userRepository.findAll(any(Sort.class))).thenReturn(List.of(admin, dev));
        when(jobRepository.findMonthlyStatsByUser(any(Instant.class), any(Instant.class)))
                .thenReturn(List.of(adminStats));

        List<UserResponse> users = userService.getAllUsers();
        assertEquals(2, users.size());

        UserResponse adminRes = users.get(0);
        assertEquals("Admin User", adminRes.fullName());
        assertEquals("admin@taskpilot.dev", adminRes.email());
        assertEquals(250_000L, adminRes.tokensUsedThisMonth());
        assertEquals(10_000_000L, adminRes.tokenQuotaMonthly());
        assertEquals(4L, adminRes.jobsCount());

        UserResponse devRes = users.get(1);
        assertEquals(0L, devRes.tokensUsedThisMonth());
        assertEquals(5_000_000L, devRes.tokenQuotaMonthly());
        assertEquals(0L, devRes.jobsCount());
    }

    @Test
    void getMyTokenUsage_shouldComputeRemainingAndPercentage() {
        User user = User.builder()
                .id("u-2")
                .fullName("Dev User")
                .email("dev@taskpilot.dev")
                .tokenQuotaMonthly(2_000_000L)
                .build();

        when(userRepository.findById("u-2")).thenReturn(Optional.of(user));
        when(jobRepository.sumMonthlyTokensByUserId(eq("u-2"), any(Instant.class), any(Instant.class)))
                .thenReturn(500_000L);

        UserTokenUsageResponse usage = userService.getMyTokenUsage("u-2");
        assertEquals("u-2", usage.userId());
        assertEquals("Dev User", usage.fullName());
        assertEquals("dev@taskpilot.dev", usage.email());
        assertEquals(500_000L, usage.tokensUsedThisMonth());
        assertEquals(2_000_000L, usage.tokenQuotaMonthly());
        assertEquals(1_500_000L, usage.remainingTokens());
        assertEquals(25.0, usage.usagePercentage());

        when(userRepository.findById("missing")).thenReturn(Optional.empty());
        AppException ex = assertThrows(AppException.class, () -> userService.getMyTokenUsage("missing"));
        assertEquals(ErrorCode.USER_NOT_FOUND, ex.getErrorCode());
    }
}
