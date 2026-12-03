package com.javabuilder.taskpilot.mapper;

import com.javabuilder.taskpilot.common.JobStatus;
import com.javabuilder.taskpilot.dto.response.CreateJobResponse;
import com.javabuilder.taskpilot.dto.response.JobDetailResponse;
import com.javabuilder.taskpilot.entity.Job;
import com.javabuilder.taskpilot.entity.User;
import org.springframework.stereotype.Component;

@Component
public class JobMapper {

    public Job toJob(User user, String ticketKey, String ticketTitle, String ticketType, String userPrompt) {
        return Job.builder()
                .user(user)
                .ticketKey(ticketKey)
                .ticketTitle(ticketTitle)
                .ticketType(ticketType)
                .userPrompt(userPrompt)
                .status(JobStatus.PENDING)
                .totalTokens(0)
                .totalInput(0)
                .totalOutput(0)
                .build();
    }

    public CreateJobResponse toCreateJobResponse(Job job) {
        return CreateJobResponse.builder()
                .id(job.getId())
                .ticketKey(job.getTicketKey())
                .ticketTitle(job.getTicketTitle())
                .status(job.getStatus())
                .createdAt(job.getCreatedAt())
                .build();
    }

    public JobDetailResponse toJobDetailResponse(Job job) {
        return JobDetailResponse.builder()
                .id(job.getId())
                .ticketKey(job.getTicketKey())
                .ticketTitle(job.getTicketTitle())
                .ticketType(job.getTicketType())
                .userPrompt(job.getUserPrompt())
                .status(job.getStatus())
                .branchName(job.getBranchName())
                .pullRequestUrl(job.getPullRequestUrl())
                .errorMessage(job.getErrorMessage())
                .totalTokens(job.getTotalTokens())
                .totalInput(job.getTotalInput())
                .totalOutput(job.getTotalOutput())
                .startedAt(job.getStartedAt())
                .finishedAt(job.getFinishedAt())
                .createdAt(job.getCreatedAt())
                .build();
    }
}
