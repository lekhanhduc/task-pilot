package com.javabuilder.taskpilot.dto.request;

public record CreatePullRequestRequest(
        String title,
        String head,
        String base,
        String body
) {}
