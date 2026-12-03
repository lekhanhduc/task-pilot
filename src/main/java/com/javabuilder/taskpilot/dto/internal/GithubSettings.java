package com.javabuilder.taskpilot.dto.internal;

public record GithubSettings(
        String repoUrl,
        String baseBranch,
        String token,
        String gitName,
        String gitEmail
) {

    public boolean hasValidRepoUrl() {
        if (repoUrl == null || !repoUrl.trim().startsWith("https://github.com/")) {
            return false;
        }
        String[] parts = splitRepoPath();
        return parts.length == 2 && !parts[0].isBlank() && !parts[1].isBlank();
    }

    public String owner() {
        return splitRepoPath()[0];
    }

    public String repo() {
        return splitRepoPath()[1];
    }

    private String[] splitRepoPath() {
        return repoUrl.trim()
                .replaceFirst("^https://github\\.com/", "")
                .replaceFirst("\\.git$", "")
                .replaceFirst("/+$", "")
                .split("/");
    }

    public String authenticatedRepoUrl() {
        return repoUrl.trim().replace("https://", "https://x-access-token:" + token + "@");
    }
}
