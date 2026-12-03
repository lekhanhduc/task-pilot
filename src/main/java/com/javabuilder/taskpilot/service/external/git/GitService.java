package com.javabuilder.taskpilot.service.external.git;

import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.sandbox.CommandRunner;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Path;

@Service
@RequiredArgsConstructor
public class GitService {

    private final CommandRunner commandRunner;

    public void cloneAndCreateBranch(GithubSettings githubSettings, Path workspace, String branchName) throws IOException {
        commandRunner.runCommand(workspace.getParent(), "git", "clone",
                "--branch", githubSettings.baseBranch(),
                githubSettings.authenticatedRepoUrl(), workspace.toString());

        commandRunner.runCommand(workspace, "git", "remote", "set-url", "origin", githubSettings.repoUrl());
        commandRunner.runCommand(workspace, "git", "config", "user.name", githubSettings.gitName());
        commandRunner.runCommand(workspace, "git", "config", "user.email", githubSettings.gitEmail());
        commandRunner.runCommand(workspace, "git", "checkout", "-b", branchName);
    }

    public boolean commitAndPush(GithubSettings githubSettings, Path workspace, String branchName, String commitMessage) throws IOException {
        commandRunner.runCommand(workspace, "git", "add", "-A");

        boolean hasChanges = !commandRunner.runCommand(workspace, "git", "status", "--porcelain").isBlank();
        if (!hasChanges) {
            return false;
        }

        commandRunner.runCommand(workspace, "git", "commit", "-m", commitMessage);
        commandRunner.runCommand(workspace, "git", "push", githubSettings.authenticatedRepoUrl(), branchName);
        return true;
    }

    public String createBranchName(Long jobId, String ticketKey, String ticketType) {
        String type = ticketType == null ? "" : ticketType.trim().toLowerCase();

        String prefix = switch (type) {
            case "bug" -> "bugfix";
            case "story", "feature", "task", "improvement" -> "feature";
            default -> "task";
        };

        return prefix + "/" + ticketKey + "-" + jobId;
    }
}