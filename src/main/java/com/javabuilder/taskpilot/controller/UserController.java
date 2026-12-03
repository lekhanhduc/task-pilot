package com.javabuilder.taskpilot.controller;

import com.javabuilder.taskpilot.dto.response.ApiResponse;
import com.javabuilder.taskpilot.dto.response.UserResponse;
import com.javabuilder.taskpilot.dto.response.UserTokenUsageResponse;
import com.javabuilder.taskpilot.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    @GetMapping
    public ApiResponse<List<UserResponse>> getAllUsers() {
        return ApiResponse.success(userService.getAllUsers());
    }

    @GetMapping("/me/token-usage")
    public ApiResponse<UserTokenUsageResponse> getMyTokenUsage(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.success(userService.getMyTokenUsage(jwt.getSubject()));
    }
}
