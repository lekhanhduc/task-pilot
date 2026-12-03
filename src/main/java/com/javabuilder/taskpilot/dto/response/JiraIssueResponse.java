package com.javabuilder.taskpilot.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

public record JiraIssueResponse(
        String key,
        Fields fields
) {
    public record Fields(
            String summary,
            String description,
            User assignee,
            User reporter,

            @JsonProperty("issuetype")
            IssueType issueType
    ) {}

    public record User(String accountId, String displayName) {}

    public record IssueType(String name) {}
}
