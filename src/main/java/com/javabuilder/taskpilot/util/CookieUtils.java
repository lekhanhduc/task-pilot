package com.javabuilder.taskpilot.util;

import com.javabuilder.taskpilot.configuration.JwtProperties;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
@RequiredArgsConstructor
public class CookieUtils {

    private static final String REFRESH_COOKIE_PATH = "/api/auth";

    private final JwtProperties jwtProperties;

    public void addRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        addCookie(response, jwtProperties.getRefreshCookieName(), refreshToken, Duration.ofDays(jwtProperties.getRefreshTokenExpirationDays()));
    }

    public void clearRefreshTokenCookie(HttpServletResponse response) {
        addCookie(response, jwtProperties.getRefreshCookieName(), "", Duration.ZERO);
    }

    private void addCookie(HttpServletResponse response, String name, String value, Duration maxAge) {
        ResponseCookie cookie = ResponseCookie.from(name, value)
                .httpOnly(true)
                .secure(jwtProperties.isRefreshCookieSecure())
                .sameSite("Lax")
                .path(REFRESH_COOKIE_PATH)
                .maxAge(maxAge)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}
