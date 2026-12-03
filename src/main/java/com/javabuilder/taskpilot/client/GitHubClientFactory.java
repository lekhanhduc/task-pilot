package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@Component
public class GitHubClientFactory {

    private static final String GITHUB_API_URL = "https://api.github.com";

    public GitHubClient create(GithubSettings githubSettings) {
        RestClient restClient = RestClient.builder()
                .baseUrl(GITHUB_API_URL)
                .defaultHeader("Authorization", "Bearer " + githubSettings.token())
                .defaultHeader("Accept", "application/vnd.github+json")
                .build();

        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClient))
                .build()
                .createClient(GitHubClient.class);
    }
}
