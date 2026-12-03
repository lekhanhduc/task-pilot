package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.JobStatus;
import com.javabuilder.taskpilot.dto.event.JobCreatedEvent;
import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import com.javabuilder.taskpilot.dto.request.CreateJobRequest;
import com.javabuilder.taskpilot.dto.response.CreateJobResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationVerifyResponse;
import com.javabuilder.taskpilot.dto.response.JobDetailResponse;
import com.javabuilder.taskpilot.entity.Job;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.dto.internal.JiraTicket;
import com.javabuilder.taskpilot.service.external.jira.JiraService;
import com.javabuilder.taskpilot.mapper.JobMapper;
import com.javabuilder.taskpilot.repository.JobRepository;
import com.javabuilder.taskpilot.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "JOB-SERVICE")
public class JobService {

    private final JiraService jiraService;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final JobMapper jobMapper;
    private final ApplicationEventPublisher eventPublisher;
    private final IntegrationSettingService integrationSettingService;

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional(rollbackFor = Exception.class)
    public CreateJobResponse createJob(String userId, CreateJobRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        IntegrationVerifyResponse verifyResponse = integrationSettingService.verifyIntegrations(userId);
        if (!verifyResponse.valid()) {
            throw new AppException(ErrorCode.INTEGRATION_VERIFICATION_FAILED, verifyResponse.message());
        }
        JiraSettings jiraSettings = integrationSettingService.getJira(userId);
        JiraTicket jiraTicket = jiraService.getIssue(jiraSettings, request.ticket());
        Job job = jobMapper.toJob(user, jiraTicket.key(), jiraTicket.summary(), jiraTicket.issueType(), request.prompt());

        jobRepository.save(job);
        eventPublisher.publishEvent(new JobCreatedEvent(job.getId()));

        return jobMapper.toCreateJobResponse(job);
    }

    @Transactional(readOnly = true)
    public List<JobDetailResponse> getAllJobs(String userId) {
        return jobRepository.findAllByUserIdOrderByIdDesc(userId).stream()
                .map(jobMapper::toJobDetailResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public JobDetailResponse getJobDetail(String userId, Long id) {
        Job job = jobRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new AppException(ErrorCode.JOB_NOT_FOUND));
        return jobMapper.toJobDetailResponse(job);
    }

    public Job getJobById(Long jobId) {
        Optional<Job> optionalJob = jobRepository.findWithUserById(jobId);
        if(optionalJob.isEmpty()) {
            log.warn("Job not found with id: {}", jobId);
            return null;
        }
        Job job = optionalJob.get();
        if(job.getStatus() != JobStatus.PENDING) {
            log.warn("Job status is not PENDING, cannot process job with id: {}", jobId);
            return null;
        }
        return job;
    }

    public Job saveOrUpdate(Job job) {
        return jobRepository.save(job);
    }
}
