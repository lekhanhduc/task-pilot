package com.javabuilder.taskpilot.controller;

import com.javabuilder.taskpilot.dto.request.AuthenticationRequest;
import com.javabuilder.taskpilot.dto.request.IntrospectRequest;
import com.javabuilder.taskpilot.dto.response.ApiResponse;
import com.javabuilder.taskpilot.dto.response.AuthenticationResponse;
import com.javabuilder.taskpilot.dto.response.IntrospectResponse;
import com.javabuilder.taskpilot.dto.response.UserResponse;
import com.javabuilder.taskpilot.service.AuthenticationService;
import com.javabuilder.taskpilot.util.CookieUtils;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/auth")
public class AuthenticationController {

    private final AuthenticationService authenticationService;
    private final CookieUtils cookieUtils;

    @PostMapping("/login")
    public ApiResponse<AuthenticationResponse> login(@RequestBody @Valid AuthenticationRequest request, HttpServletResponse response) {
        var data = authenticationService.login(request);
        cookieUtils.addRefreshTokenCookie(response, data.refreshToken());
        return ApiResponse.success(data);
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthenticationResponse> refresh(@CookieValue(name = "refresh_token", required = false) String refreshToken,
            HttpServletResponse response
    ) {
        var data = authenticationService.refresh(refreshToken);
        cookieUtils.addRefreshTokenCookie(response, data.refreshToken());
        return ApiResponse.success(data);
    }

    @PostMapping("/logout")
    public ApiResponse<String> logout(HttpServletResponse response) {
        cookieUtils.clearRefreshTokenCookie(response);
        return ApiResponse.success("Logged out");
    }

    @PostMapping("/introspect")
    public ApiResponse<IntrospectResponse> introspect(@RequestBody @Valid IntrospectRequest request) {
        return ApiResponse.success(authenticationService.introspect(request));
    }

    @GetMapping("/me")
    public ApiResponse<UserResponse> myInfo(@AuthenticationPrincipal Jwt jwt) {
        var userId = jwt.getSubject();
        return ApiResponse.success(authenticationService.myInfo(userId));
    }
}
