package com.javabuilder.taskpilot.mapper;

import com.javabuilder.taskpilot.common.JobStepType;
import com.javabuilder.taskpilot.common.StepStatus;
import com.javabuilder.taskpilot.dto.response.JobStepResponse;
import com.javabuilder.taskpilot.entity.Job;
import com.javabuilder.taskpilot.entity.JobStep;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class JobStepMapper {

    private static final int MAX_SUMMARY_LENGTH = 500;
    private static final int MAX_DETAIL_LENGTH = 10_000;

    public JobStep toJobStep(Job job, JobStepType type, StepStatus status, String summary, String detail) {
        Instant now = Instant.now();
        return JobStep.builder()
                .job(job)
                .jobStepType(type)
                .status(status)
                .summary(truncate(summary, MAX_SUMMARY_LENGTH))
                .detail(truncate(detail, MAX_DETAIL_LENGTH))
                .startedAt(now)
                .finishedAt(now)
                .build();
    }

    public JobStepResponse toJobStepResponse(JobStep step) {
        return JobStepResponse.builder()
                .id(step.getId())
                .jobId(step.getJob() != null ? step.getJob().getId() : null)
                .jobStepType(step.getJobStepType())
                .summary(step.getSummary())
                .detail(step.getDetail())
                .status(step.getStatus())
                .startedAt(step.getStartedAt())
                .finishedAt(step.getFinishedAt())
                .build();
    }

    private String truncate(String value, int maxLength) {
        if (value == null || value.length() <= maxLength) {
            return value;
        }
        return value.substring(0, maxLength);
    }
}
