package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.JobStepType;
import com.javabuilder.taskpilot.common.StepStatus;
import com.javabuilder.taskpilot.dto.response.JobStepResponse;
import com.javabuilder.taskpilot.entity.Job;
import com.javabuilder.taskpilot.entity.JobStep;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.mapper.JobStepMapper;
import com.javabuilder.taskpilot.repository.JobRepository;
import com.javabuilder.taskpilot.repository.JobStepRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "JOB-STEP-SERVICE")
public class JobStepService {

    private final JobRepository jobRepository;
    private final JobStepRepository jobStepRepository;
    private final JobStepMapper jobStepMapper;

    public void saveJobStep(Job job, JobStepType type, StepStatus status, String summary, String detail) {
        JobStep jobStep = jobStepMapper.toJobStep(job, type, status, summary, detail);
        jobStepRepository.save(jobStep);
        log.info("Job {} | step {} | {} | {}", job.getId(), type, status, jobStep.getSummary());
    }

    @Transactional(readOnly = true)
    public List<JobStepResponse> getStepsByJobId(String userId, Long jobId) {
        if (!jobRepository.existsByIdAndUserId(jobId, userId)) {
            throw new AppException(ErrorCode.JOB_NOT_FOUND);
        }
        return jobStepRepository.findByJobIdOrderByIdAsc(jobId).stream()
                .map(jobStepMapper::toJobStepResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public JobStepResponse getStepById(String userId, Long stepId) {
        JobStep step = jobStepRepository.findByIdAndJobUserId(stepId, userId)
                .orElseThrow(() -> new AppException(ErrorCode.JOB_STEP_NOT_FOUND));
        return jobStepMapper.toJobStepResponse(step);
    }
}
