package com.javabuilder.taskpilot.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

public record PullRequestResponse(
        @JsonProperty("html_url")
        String htmlUrl
) {}
