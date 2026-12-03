package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.UserRole;
import com.javabuilder.taskpilot.common.UserStatus;
import com.javabuilder.taskpilot.dto.request.AuthenticationRequest;
import com.javabuilder.taskpilot.dto.request.IntrospectRequest;
import com.javabuilder.taskpilot.dto.response.AuthenticationResponse;
import com.javabuilder.taskpilot.dto.response.IntrospectResponse;
import com.javabuilder.taskpilot.dto.response.UserResponse;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.repository.UserRepository;
import com.javabuilder.taskpilot.security.UserPrinciple;
import com.nimbusds.jwt.JWTClaimsSet;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthenticationServiceTest {

    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private UserRepository userRepository;
    @Mock
    private JwtService jwtService;

    private AuthenticationService authenticationService;
    private User user;

    @BeforeEach
    void setUp() {
        authenticationService = new AuthenticationService(
                authenticationManager,
                userRepository,
                jwtService
        );
        user = User.builder()
                .id("user-uuid-1")
                .fullName("System Administrator")
                .email("admin@taskpilot.dev")
                .password("encoded")
                .role(UserRole.ADMIN)
                .status(UserStatus.ACTIVE)
                .build();
    }

    @Test
    void login_shouldAuthenticateAndReturnTokens() {
        UserPrinciple principal = new UserPrinciple(user);
        Authentication auth = new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());

        when(authenticationManager.authenticate(any())).thenReturn(auth);
        when(jwtService.generateAccessToken("user-uuid-1", UserRole.ADMIN)).thenReturn("jwt-access-token");
        when(jwtService.generateRefreshToken("user-uuid-1")).thenReturn("jwt-refresh-token");

        AuthenticationResponse response = authenticationService.login(
                new AuthenticationRequest("ADMIN@taskpilot.dev", "123456")
        );

        assertEquals("user-uuid-1", response.userId());
        assertEquals("jwt-access-token", response.accessToken());
        assertEquals("jwt-refresh-token", response.refreshToken());
        assertEquals(UserRole.ADMIN, response.role());
        verify(userRepository).save(user);
    }

    @Test
    void refresh_shouldValidateTokenAndRejectLockedOrInvalid() {
        AppException blankEx = assertThrows(AppException.class, () -> authenticationService.refresh("  "));
        assertEquals(ErrorCode.INVALID_REFRESH_TOKEN, blankEx.getErrorCode());

        JWTClaimsSet claims = new JWTClaimsSet.Builder().subject("user-uuid-1").build();
        when(jwtService.verifyRefreshToken("old-rt")).thenReturn(claims);
        when(userRepository.findById("user-uuid-1")).thenReturn(Optional.of(user));
        when(jwtService.generateAccessToken("user-uuid-1", UserRole.ADMIN)).thenReturn("new-access-token");
        when(jwtService.generateRefreshToken("user-uuid-1")).thenReturn("new-rt");

        AuthenticationResponse response = authenticationService.refresh("old-rt");

        assertEquals("user-uuid-1", response.userId());
        assertEquals("new-access-token", response.accessToken());
        assertEquals("new-rt", response.refreshToken());
        assertEquals(UserRole.ADMIN, response.role());

        user.setStatus(UserStatus.LOCKED);
        AppException lockedEx = assertThrows(AppException.class, () -> authenticationService.refresh("old-rt"));
        assertEquals(ErrorCode.ACCOUNT_LOCKED, lockedEx.getErrorCode());
    }

    @Test
    void myInfo_shouldReturnUserResponseByUserId() {
        when(userRepository.findById("user-uuid-1")).thenReturn(Optional.of(user));
        UserResponse info = authenticationService.myInfo("user-uuid-1");
        assertEquals("user-uuid-1", info.id());
        assertEquals("admin@taskpilot.dev", info.email());
    }

    @Test
    void introspect_shouldDelegateToJwtService() {
        when(jwtService.introspect("tok")).thenReturn(new IntrospectResponse(true, "ADMIN"));
        IntrospectResponse res = authenticationService.introspect(new IntrospectRequest("tok"));
        assertTrue(res.valid());
        assertEquals("ADMIN", res.role());
    }
}
