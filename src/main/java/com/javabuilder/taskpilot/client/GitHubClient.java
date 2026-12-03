package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.request.CreatePullRequestRequest;
import com.javabuilder.taskpilot.dto.response.PullRequestResponse;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

import java.util.Map;

@HttpExchange("/repos")
public interface GitHubClient {

    @GetExchange("/{owner}/{repo}")
    Map<String, Object> getRepository(@PathVariable String owner, @PathVariable String repo);

    @GetExchange("/{owner}/{repo}/branches/{branch}")
    Map<String, Object> getBranch(@PathVariable String owner, @PathVariable String repo, @PathVariable String branch);

    @PostExchange("/{owner}/{repo}/pulls")
    PullRequestResponse createPullRequest(@PathVariable String owner, @PathVariable String repo, @RequestBody CreatePullRequestRequest request);
}
