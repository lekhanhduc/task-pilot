package com.javabuilder.taskpilot.service.external.git;

import com.javabuilder.taskpilot.client.GitHubClient;
import com.javabuilder.taskpilot.client.GitHubClientFactory;
import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.dto.request.CreatePullRequestRequest;
import com.javabuilder.taskpilot.dto.response.PullRequestResponse;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "GITHUB-SERVICE")
public class GitHubService {

    private final GitHubClientFactory gitHubClientFactory;

    public void verifyConnection(GithubSettings githubSettings) {
        if (githubSettings == null || !githubSettings.hasValidRepoUrl()
                || githubSettings.token() == null || githubSettings.token().isBlank()) {
            throw new AppException(ErrorCode.INTEGRATION_NOT_CONFIGURED, "Missing or invalid GitHub Repo URL or Personal Access Token");
        }
        String baseBranch = (githubSettings.baseBranch() == null || githubSettings.baseBranch().isBlank())
                ? "main"
                : githubSettings.baseBranch().trim();
        GitHubClient client = gitHubClientFactory.create(githubSettings);
        client.getRepository(githubSettings.owner(), githubSettings.repo());
        client.getBranch(githubSettings.owner(), githubSettings.repo(), baseBranch);
    }

    public String createPullRequest(GithubSettings githubSettings, String branchName, String title, String body) {
        GitHubClient client = gitHubClientFactory.create(githubSettings);

        PullRequestResponse response = client.createPullRequest(
                githubSettings.owner(),
                githubSettings.repo(),
                new CreatePullRequestRequest(title, branchName, githubSettings.baseBranch(), body == null ? "" : body));

        if (response == null || response.htmlUrl() == null) {
            throw new AppException(ErrorCode.PULL_REQUEST_FAILED);
        }
        log.info("Created pull request: {}", response.htmlUrl());
        return response.htmlUrl();
    }
}