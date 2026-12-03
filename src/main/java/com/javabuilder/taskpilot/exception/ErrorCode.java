package com.javabuilder.taskpilot.exception;

import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;

@Getter
@RequiredArgsConstructor
public enum ErrorCode {

    JOB_NOT_FOUND(404, "Job not found", HttpStatus.NOT_FOUND),
    COMMAND_TIMEOUT(500, "Command timeout", HttpStatus.INTERNAL_SERVER_ERROR),
    COMMAND_FAILED(500, "Command failed", HttpStatus.INTERNAL_SERVER_ERROR),
    COMMAND_INTERRUPTED(500, "Command interrupted", HttpStatus.INTERNAL_SERVER_ERROR),
    COMMAND_OUTPUT_ERROR(500, "Cannot read command output", HttpStatus.INTERNAL_SERVER_ERROR),
    TEST_FAILED(500, "Tests failed", HttpStatus.INTERNAL_SERVER_ERROR),
    NO_CODE_CHANGES(500, "Agent did not change any file", HttpStatus.INTERNAL_SERVER_ERROR),
    PULL_REQUEST_FAILED(500, "Cannot create pull request", HttpStatus.INTERNAL_SERVER_ERROR),
    INTEGRATION_NOT_FOUND(500, "Integration not found", HttpStatus.INTERNAL_SERVER_ERROR),
    INTEGRATION_NOT_CONFIGURED(400, "Integration settings are not configured", HttpStatus.BAD_REQUEST),
    INTEGRATION_VERIFICATION_FAILED(400, "Integration verification failed", HttpStatus.BAD_REQUEST),
    NOTIFICATION_NOT_FOUND(404, "Notification setting not found", HttpStatus.NOT_FOUND),
    JOB_STEP_NOT_FOUND(404, "Job step not found", HttpStatus.NOT_FOUND),
    INVALID_CREDENTIALS(401, "Invalid email or password", HttpStatus.UNAUTHORIZED),
    ACCOUNT_LOCKED(403, "User account is locked", HttpStatus.FORBIDDEN),
    UNAUTHORIZED(401, "Unauthorized", HttpStatus.UNAUTHORIZED),
    FORBIDDEN(403, "Access denied", HttpStatus.FORBIDDEN),
    INVALID_REFRESH_TOKEN(401, "Invalid or expired refresh token", HttpStatus.UNAUTHORIZED),
    USER_NOT_FOUND(404, "User not found", HttpStatus.NOT_FOUND),
    EMAIL_ALREADY_EXISTS(409, "Email already exists", HttpStatus.CONFLICT),
    TOKEN_GENERATION_FAILED(500, "Failed to generate JWT token", HttpStatus.INTERNAL_SERVER_ERROR);

    private final int code;
    private final String message;
    private final HttpStatus httpStatus;
}
