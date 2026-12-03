package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.TokenType;
import com.javabuilder.taskpilot.common.UserRole;
import com.javabuilder.taskpilot.configuration.JwtProperties;
import com.javabuilder.taskpilot.configuration.SecurityConfiguration;
import com.javabuilder.taskpilot.dto.response.AuthenticationResponse;
import com.javabuilder.taskpilot.dto.response.IntrospectResponse;
import com.javabuilder.taskpilot.security.JwtAccessDeniedHandler;
import com.javabuilder.taskpilot.security.JwtAuthenticationEntryPoint;
import com.nimbusds.jwt.JWTClaimsSet;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.InsufficientAuthenticationException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import tools.jackson.databind.json.JsonMapper;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.util.Objects;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private JwtService jwtService;
    private JwtDecoder resourceServerDecoder;

    @BeforeEach
    void setUp() {
        JwtProperties props = new JwtProperties();
        props.setSecretKey("test-secret-key-for-taskpilot-unit-tests-at-least-64-bytes-123456");
        props.setIssuer("https://taskpilot.local");
        props.setAccessTokenExpirationMinutes(15);
        props.setRefreshTokenExpirationDays(7);

        JsonMapper jsonMapper = JsonMapper.builder().build();
        SecurityConfiguration config = new SecurityConfiguration(
                new JwtAuthenticationEntryPoint(jsonMapper),
                new JwtAccessDeniedHandler(jsonMapper)
        );
        SecretKey secretKey = config.jwtSecretKey(props);
        resourceServerDecoder = config.jwtDecoder(secretKey);

        jwtService = new JwtService(secretKey, props);
    }

    @Test
    void generateAccessToken_shouldUseUserIdAsSubjectAnd15MinutesExpiry() {
        String userId = "a1b2c3d4-0000-4000-8000-000000000001";
        String token = jwtService.generateAccessToken(userId, UserRole.ADMIN);

        Jwt decoded = resourceServerDecoder.decode(token);
        assertEquals(userId, decoded.getSubject());
        assertEquals("https://taskpilot.local", Objects.requireNonNull(decoded.getIssuer()).toString());
        assertEquals(java.util.List.of("ADMIN"), decoded.getClaimAsStringList("roles"));

        Duration ttl = Duration.between(decoded.getIssuedAt(), decoded.getExpiresAt());
        assertEquals(15, ttl.toMinutes());
    }

    @Test
    void generateAndVerifyRefreshToken_shouldUseUserIdAndRefreshType() throws Exception {
        String userId = "a1b2c3d4-0000-4000-8000-000000000001";
        String refreshToken = jwtService.generateRefreshToken(userId);

        JWTClaimsSet claims = jwtService.verifyRefreshToken(refreshToken);
        assertNotNull(claims);
        assertEquals(userId, claims.getSubject());
        assertEquals(TokenType.REFRESH.name(), claims.getStringClaim("type"));
        assertNotNull(claims.getJWTID());
        assertFalse(jwtService.introspect(refreshToken).valid());

        String accessToken = jwtService.generateAccessToken(userId, UserRole.DEVELOPER);
        assertNull(jwtService.verifyRefreshToken(accessToken));
    }

    @Test
    void introspect_shouldReturnValidAndRoleOrFalseOnBadToken() {
        String token = jwtService.generateAccessToken("user-uuid-1", UserRole.DEVELOPER);

        IntrospectResponse valid = jwtService.introspect(token);
        assertTrue(valid.valid());
        assertEquals("DEVELOPER", valid.role());

        IntrospectResponse invalid = jwtService.introspect(token + "tampered");
        assertFalse(invalid.valid());
        assertNull(invalid.role());

        IntrospectResponse blank = jwtService.introspect(" ");
        assertFalse(blank.valid());
        assertNull(blank.role());
    }

    @Test
    void securityHandlersAndResponseSerialization_shouldMatchContract() throws Exception {
        JsonMapper jsonMapper = JsonMapper.builder().build();
        JwtAuthenticationEntryPoint entryPoint = new JwtAuthenticationEntryPoint(jsonMapper);
        JwtAccessDeniedHandler deniedHandler = new JwtAccessDeniedHandler(jsonMapper);

        MockHttpServletRequest req = new MockHttpServletRequest("GET", "/api/jobs");
        MockHttpServletResponse unauthRes = new MockHttpServletResponse();
        entryPoint.commence(req, unauthRes, new InsufficientAuthenticationException("No token"));
        assertEquals(401, unauthRes.getStatus());
        assertTrue(unauthRes.getContentAsString().contains("\"code\":401"));
        assertTrue(unauthRes.getContentAsString().contains("\"message\":\"Unauthorized\""));

        MockHttpServletResponse forbiddenRes = new MockHttpServletResponse();
        deniedHandler.handle(req, forbiddenRes, new AccessDeniedException("Forbidden"));
        assertEquals(403, forbiddenRes.getStatus());
        assertTrue(forbiddenRes.getContentAsString().contains("\"code\":403"));
        assertTrue(forbiddenRes.getContentAsString().contains("\"message\":\"Access denied\""));

        AuthenticationResponse authResponse = AuthenticationResponse.builder()
                .userId("u1")
                .accessToken("acc-tok")
                .refreshToken("secret-ref-tok")
                .role(UserRole.ADMIN)
                .build();
        String json = jsonMapper.writeValueAsString(authResponse);
        assertTrue(json.contains("\"userId\":\"u1\""));
        assertTrue(json.contains("\"accessToken\":\"acc-tok\""));
        assertTrue(json.contains("\"role\":\"ADMIN\""));
        assertFalse(json.contains("secret-ref-tok"));
    }
}
