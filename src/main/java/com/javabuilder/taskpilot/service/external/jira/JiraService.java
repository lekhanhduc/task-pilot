package com.javabuilder.taskpilot.service.external.jira;

import com.javabuilder.taskpilot.agent.AgentPrompts;
import com.javabuilder.taskpilot.client.JiraClient;
import com.javabuilder.taskpilot.client.JiraClientFactory;
import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import com.javabuilder.taskpilot.dto.internal.JiraTicket;
import com.javabuilder.taskpilot.dto.response.JiraIssueResponse;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "JIRA-SERVICE")
public class JiraService {

    private final JiraClientFactory jiraClientFactory;
    private final ChatClient chatClient;

    public void verifyConnection(JiraSettings jiraSettings) {
        if (jiraSettings == null
                || jiraSettings.baseUrl() == null || jiraSettings.baseUrl().isBlank()
                || jiraSettings.email() == null || jiraSettings.email().isBlank()
                || jiraSettings.apiToken() == null || jiraSettings.apiToken().isBlank()) {
            throw new AppException(ErrorCode.INTEGRATION_NOT_CONFIGURED, "Missing Jira configuration (Base URL, Email, or API Token)");
        }
        JiraClient jiraClient = jiraClientFactory.create(jiraSettings);
        jiraClient.getCurrentUser();
    }

    public JiraTicket getIssue(JiraSettings jiraSettings, String ticketKey) {
        JiraClient jiraClient = jiraClientFactory.create(jiraSettings);
        JiraIssueResponse issueResponse = jiraClient.getIssue(ticketKey, "summary,description,issuetype,assignee,reporter");
        JiraIssueResponse.Fields fields = issueResponse.fields();

        return JiraTicket.builder()
                .key(issueResponse.key())
                .summary(fields.summary() != null ? fields.summary() : "")
                .description(fields.description() != null ? fields.description() : "")
                .assignee(fields.assignee() != null && fields.assignee().displayName() != null ? fields.assignee().displayName() : "")
                .reporter(fields.reporter() != null && fields.reporter().displayName() != null ? fields.reporter().displayName() : "")
                .issueType(fields.issueType() != null && fields.issueType().name() != null ? fields.issueType().name() : "")
                .build();
    }

    public void addCommentJira(JiraSettings jiraSettings, JiraTicket ticket, String agentSummary, String pullRequestUrl) {
        String userContext = """
                <ticket>
                Key: %s
                Title: %s
                Description: %s
                </ticket>
                <changes_made>
                %s
                </changes_made>
                """.formatted(
                ticket.key(),
                ticket.summary(),
                ticket.description() != null ? ticket.description() : "(No description)",
                agentSummary != null && !agentSummary.isBlank() ? agentSummary : "Completed implementation."
        );
        String commentBody = chatClient.prompt()
                .system(AgentPrompts.jiraCommentPrompt(pullRequestUrl))
                .user(userContext)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "jira-comment-" + ticket.key()))
                .call()
                .content();
        if (commentBody == null || commentBody.isBlank()) {
            commentBody = "Completed task: " + pullRequestUrl;
        }

        JiraClient jiraClient = jiraClientFactory.create(jiraSettings);
        jiraClient.addComment(ticket.key(), Map.of("body", commentBody));
        log.info("Added AI-generated report comment to Jira ticket: {}", ticket.key());
    }
}
