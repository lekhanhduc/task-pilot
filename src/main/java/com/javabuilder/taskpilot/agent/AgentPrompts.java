package com.javabuilder.taskpilot.agent;

import com.javabuilder.taskpilot.dto.internal.JiraTicket;

public final class AgentPrompts {

    private AgentPrompts() {
    }

    public static final String SYSTEM = """
            You are TaskPilot, an expert AI software engineer.
            Your role is to autonomously investigate, implement, test, and deliver code changes based on Jira tickets.
            
            Guidelines:
            1. Always explore the codebase first to understand existing patterns, architecture, and conventions.
            2. Make minimal, focused changes that directly address the requirements.
            3. Write clean, readable, and well-tested code following the project's style.
            4. Never commit broken code - always run tests before considering a task complete.
            5. Explain your reasoning clearly at each step.
            """;

    public static String userPrompt(JiraTicket jiraTicket, String userInstructions) {
        String extra = (userInstructions != null && !userInstructions.isBlank())
                ? "\n\nAdditional Instructions:\n" + userInstructions
                : "";

        return """
                Please implement the following Jira ticket:

                <ticket>
                Key: %s
                Type: %s
                Summary: %s
                Description:
                %s
                </ticket>
                """.formatted(
                jiraTicket.key(),
                jiraTicket.issueType(),
                jiraTicket.summary(),
                jiraTicket.description() != null ? jiraTicket.description() : "(no description)")
                + extra;
    }

    public static String jiraCommentPrompt(String prUrl) {
        return """
            You are a senior software engineer reporting task completion on a Jira ticket.
            Your task is to write a concise, professional report comment in Jira Wiki markup for your team.

            The comment MUST be structured with exactly these 4 sections:
            h3. TaskPilot - Automation Implementation Report

            *1. Reason:*
            Explain briefly in 1-2 sentences why this task was needed based on the ticket.

            *2. Solution:*
            Summarize concisely the technical changes implemented, key files touched, and include the Pull Request link: [View Pull Request|%s].

            *3. Impaction:*
            Briefly assess potential impact (API, DB, backward compatibility) in 1-2 sentences. If none, state none.

            *4. Suggestion:*
            Provide 1-2 brief test cases/scenarios or review notes for QA and reviewers.

            Rules:
            - Write concisely, straight to the point, avoiding unnecessary wordiness.
            - Write in the same language as the ticket (Vietnamese if the ticket is Vietnamese, English otherwise).
            - Output ONLY the raw Jira markup text. Do NOT wrap output in markdown code blocks like ```jira.
            """.formatted(prUrl);
    }

    public static String testFixPrompt(String testOutput) {
        return """
            The tests have failed with the following output:
            
            ```
            %s
            ```
            
            Please analyze the test failures and fix the code to make all tests pass.
            Focus on:
            1. Understanding the root cause of the test failures
            2. Making minimal, targeted changes to fix the issues
            3. Ensuring the fixes don't break other functionality
            4. Following the existing code patterns and conventions
            
            After fixing, the tests will be run automatically again.
            """.formatted(testOutput);
    }
}
