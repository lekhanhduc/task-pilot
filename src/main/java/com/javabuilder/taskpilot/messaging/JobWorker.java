package com.javabuilder.taskpilot.messaging;

import com.javabuilder.taskpilot.dto.internal.AgentExecutionResult;
import com.javabuilder.taskpilot.agent.AgentPrompts;
import com.javabuilder.taskpilot.agent.AgentService;
import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import com.javabuilder.taskpilot.sandbox.CommandResult;
import com.javabuilder.taskpilot.agent.CodeVerifier;
import com.javabuilder.taskpilot.sandbox.WorkspaceManager;
import com.javabuilder.taskpilot.common.JobStatus;
import com.javabuilder.taskpilot.common.JobStepType;
import com.javabuilder.taskpilot.common.StepStatus;
import com.javabuilder.taskpilot.configuration.RabbitMQConfiguration;
import com.javabuilder.taskpilot.entity.Job;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.service.IntegrationSettingService;
import com.javabuilder.taskpilot.service.JobStepService;
import com.javabuilder.taskpilot.service.external.git.GitHubService;
import com.javabuilder.taskpilot.service.external.git.GitService;
import com.javabuilder.taskpilot.service.external.jira.JiraService;
import com.javabuilder.taskpilot.dto.internal.JiraTicket;
import com.javabuilder.taskpilot.service.JobService;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.service.external.notification.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.file.Path;
import java.time.Instant;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "JOB-WORKER")
public class JobWorker {

    private final JobService jobService;
    private final WorkspaceManager workspaceManager;
    private final GitService gitService;
    private final JobStepService jobStepService;
    private final JiraService jiraService;
    private final AgentService agentService;
    private final CodeVerifier codeVerifier;
    private final GitHubService gitHubService;
    private final IntegrationSettingService integrationSettingService;
    private final NotificationService notificationService;

    @RabbitListener(queues = RabbitMQConfiguration.JOB_QUEUE)
    public void processJob(Long jobId) {
        Job job = jobService.getJobById(jobId);
        if (job == null) {
            return;
        }
        if (job.getUser() == null || job.getUser().getId() == null) {
            log.error("Job {} has no owner user, marking as FAILED", jobId);
            job.setStatus(JobStatus.FAILED);
            job.setErrorMessage("Job owner not found");
            job.setFinishedAt(Instant.now());
            jobService.saveOrUpdate(job);
            return;
        }
        String userId = job.getUser().getId();

        // Step 1: Set status to RUNNING
        job.setStatus(JobStatus.RUNNING);
        job.setStartedAt(Instant.now());
        job = jobService.saveOrUpdate(job);

        log.info("Job {} started", jobId);

        Path workspace = null;
        try {
            JiraSettings jiraSettings = integrationSettingService.getJira(userId);
            GithubSettings githubSettings = integrationSettingService.getGithub(userId);
            String configuredSandboxRoot = integrationSettingService.getSandboxWorkspaceRoot(userId);

            // Step 2: Fetch Jira
            JiraTicket jiraTicket = jiraService.getIssue(jiraSettings, job.getTicketKey());
            jobStepService.saveJobStep(job, JobStepType.FETCH_JIRA, StepStatus.SUCCESS, "Fetched ticket " + jiraTicket.key(), null);
            log.info("Fetched Jira ticket");

            // Step 3: Setup Sandbox
            String branchName = gitService.createBranchName(job.getId(), job.getTicketKey(), job.getTicketType());
            workspace = workspaceManager.createWorkspace(userId, configuredSandboxRoot, job.getId());

            gitService.cloneAndCreateBranch(githubSettings, workspace, branchName);
            job.setBranchName(branchName);
            job = jobService.saveOrUpdate(job);
            jobStepService.saveJobStep(job, JobStepType.SETUP_SANDBOX, StepStatus.SUCCESS, "Cloned repo, branch " + branchName, null);
            log.info("Setup sandbox completed");

            // Step 4: Call Agent
            AgentExecutionResult agentExecutionResult = agentService.execute(job.getId(), workspace, jiraTicket, job.getUserPrompt());
            accumulateTokenUsage(job, agentExecutionResult);
            log.info("Agent executed successfully");

            job = jobService.saveOrUpdate(job);
            jobStepService.saveJobStep(job, JobStepType.CALL_AGENT, StepStatus.SUCCESS, "Agent executed successfully", null);

            // Step 5: Run Test with retry logic
            job = runTestsWithRetry(job, workspace, jiraTicket);
            log.info("Test run completed");

            // Step 6: Commit code if test pass
            boolean hasChanges = gitService.commitAndPush(githubSettings, workspace, branchName, job.getTicketKey() + ": " + job.getTicketTitle());
            if (!hasChanges) {
                throw new AppException(ErrorCode.NO_CODE_CHANGES);
            }
            jobStepService.saveJobStep(job, JobStepType.COMMIT_PUSH, StepStatus.SUCCESS, "Pushed branch " + branchName, null);
            log.info("Code committed and pushed");

            // Step 7: Create pull request
            String pullRequestUrl = gitHubService.createPullRequest(githubSettings, branchName, job.getTicketKey() + ": " + job.getTicketTitle(), agentExecutionResult.summary());
            job.setPullRequestUrl(pullRequestUrl);
            job = jobService.saveOrUpdate(job);
            jobStepService.saveJobStep(job, JobStepType.CREATE_PR, StepStatus.SUCCESS, "Created pull request", pullRequestUrl);
            log.info("Pull request created");

            // Step 8: Update Jira status and add comment jira
            jiraService.addCommentJira(jiraSettings, jiraTicket, agentExecutionResult.summary(), pullRequestUrl);
            jobStepService.saveJobStep(job, JobStepType.UPDATE_JIRA, StepStatus.SUCCESS, "Updated Jira status and added comment", null);
            log.info("Jira updated");

            // Step 9: Update Job Status & Send Notifications
            job.setStatus(JobStatus.SUCCESS);

            log.info("Job {} completed successfully for ticket {}. Sending notifications...", job.getId(), job.getTicketKey());
            notificationService.sendNotification(userId, NotificationMessage.builder()
                    .jobId(job.getId())
                    .ticketKey(job.getTicketKey())
                    .ticketTitle(job.getTicketTitle())
                    .status(JobStatus.SUCCESS)
                    .pullRequestUrl(pullRequestUrl)
                    .summary(agentExecutionResult.summary())
                    .build());
            jobStepService.saveJobStep(job, JobStepType.SEND_NOTIFICATION, StepStatus.SUCCESS, "Sent notifications", null);
        } catch (Exception e) {
            log.error("Job {} failed", jobId, e);
            job.setStatus(JobStatus.FAILED);
            job.setErrorMessage(e.getMessage());

            log.info("Sending failure notification for job {}...", job.getId());
            notificationService.sendNotification(userId, NotificationMessage.builder()
                    .jobId(job.getId())
                    .ticketKey(job.getTicketKey())
                    .ticketTitle(job.getTicketTitle())
                    .status(JobStatus.FAILED)
                    .errorMessage(e.getMessage())
                    .build());
            jobStepService.saveJobStep(job, JobStepType.SEND_NOTIFICATION, StepStatus.SUCCESS, "Sent failure notification", null);
        } finally {
            job.setFinishedAt(Instant.now());
            jobService.saveOrUpdate(job);
            if (workspace != null) {
                workspaceManager.deleteWorkspace(workspace);
            }
        }
    }

    private Job runTestsWithRetry(Job job, Path workspace, JiraTicket jiraTicket) throws IOException {
        int maxRetries = 3;
        for (int attempt = 1; attempt <= maxRetries; attempt++) {
            CommandResult testResult = codeVerifier.verify(workspace);
            if (testResult.exitCode() == 0) {
                jobStepService.saveJobStep(job, JobStepType.RUN_TEST, StepStatus.SUCCESS,
                        "Tests passed on attempt " + attempt, tail(testResult.output()));
                return job;
            }

            String errorOutput = tail(testResult.output());
            jobStepService.saveJobStep(job, JobStepType.RUN_TEST, StepStatus.FAILED,
                    "Tests failed on attempt " + attempt, errorOutput);

            if (attempt == maxRetries) {
                job.setStatus(JobStatus.FAILED);
                jobService.saveOrUpdate(job);
                throw new AppException(ErrorCode.TEST_FAILED, "Tests failed after " + maxRetries + " attempts: " + errorOutput);
            }

            String fixPrompt = AgentPrompts.testFixPrompt(errorOutput);
            AgentExecutionResult fixResult = agentService.execute(job.getId(), workspace, jiraTicket, fixPrompt);
            accumulateTokenUsage(job, fixResult);
            job = jobService.saveOrUpdate(job);
            jobStepService.saveJobStep(job, JobStepType.CALL_AGENT, StepStatus.SUCCESS, "AI fix attempt " + attempt + " completed", null);
        }
        return job;
    }

    private void accumulateTokenUsage(Job job, AgentExecutionResult executionResult) {
        job.setTotalTokens(job.getTotalTokens() + executionResult.totalTokens());
        job.setTotalInput(job.getTotalInput() + executionResult.totalInput());
        job.setTotalOutput(job.getTotalOutput() + executionResult.totalOutput());
    }

    private String tail(String text) {
        if (text == null || text.isBlank()) {
            return "";
        }
        if (text.length() <= 3000) {
            return text;
        }
        return text.substring(text.length() - 3000);
    }
}
