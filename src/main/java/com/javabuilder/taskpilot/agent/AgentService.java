package com.javabuilder.taskpilot.agent;

import com.javabuilder.taskpilot.dto.internal.AgentExecutionResult;
import com.javabuilder.taskpilot.dto.internal.TokenUsage;
import com.javabuilder.taskpilot.sandbox.CommandRunner;
import com.javabuilder.taskpilot.dto.internal.JiraTicket;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.memory.ChatMemory;
import org.springframework.ai.chat.metadata.Usage;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.stereotype.Service;

import java.nio.file.Path;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "AGENT-SERVICE")
public class AgentService {

    private final ChatClient chatClient;
    private final CommandRunner commandRunner;

    public AgentExecutionResult execute(Long jobId, Path workspace, JiraTicket jiraTicket, String userInstructions) {
        log.info("Executing agent for job {}", jobId);
        FileTools fileTools = new FileTools(workspace);
        MavenTools mavenTools = new MavenTools(workspace, commandRunner);

        ChatResponse response = chatClient.prompt()
                .system(AgentPrompts.SYSTEM)
                .user(AgentPrompts.userPrompt(jiraTicket, userInstructions))
                .tools(fileTools, mavenTools)
                .advisors(a -> a.param(ChatMemory.CONVERSATION_ID, "job-" + jobId))
                .call()
                .chatResponse();

        log.info("Agent execution for job {} completed", jobId);

        if(response == null) {
            return AgentExecutionResult.builder()
                    .summary("no result")
                    .totalTokens(0)
                    .build();
        }

        String summary = Optional.of(response)
                .map(ChatResponse::getResult)
                .map(generation -> generation.getOutput().getText())
                .orElse("no result");

        TokenUsage tokenUsage = extractUsage(response);
        log.info("Total tokens: {}", tokenUsage.input() + tokenUsage.output());

        return AgentExecutionResult.builder()
                .summary(summary)
                .totalInput(tokenUsage.input())
                .totalOutput(tokenUsage.output())
                .totalTokens(tokenUsage.input() + tokenUsage.output())
                .build();
    }

    private TokenUsage extractUsage(ChatResponse response) {
        if (response == null) {
            return new TokenUsage(0, 0);
        }
        Usage usage = response.getMetadata().getUsage();
        long input = usage.getPromptTokens();
        long output = usage.getCompletionTokens();
        return TokenUsage.builder()
                .input(input)
                .output(output)
                .build();
    }
}
