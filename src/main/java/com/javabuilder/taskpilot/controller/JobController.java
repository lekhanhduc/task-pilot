package com.javabuilder.taskpilot.controller;

import com.javabuilder.taskpilot.dto.request.CreateJobRequest;
import com.javabuilder.taskpilot.dto.response.ApiResponse;
import com.javabuilder.taskpilot.dto.response.CreateJobResponse;
import com.javabuilder.taskpilot.dto.response.JobDetailResponse;
import com.javabuilder.taskpilot.service.JobService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/jobs")
public class JobController {

    private final JobService jobService;

    @PostMapping
    public ApiResponse<CreateJobResponse> createJob(@AuthenticationPrincipal Jwt jwt, @RequestBody @Valid CreateJobRequest request
    ) {
        var userId = jwt.getSubject();
        return ApiResponse.success(jobService.createJob(userId, request));
    }

    @GetMapping
    public ApiResponse<List<JobDetailResponse>> getAllJobs(@AuthenticationPrincipal Jwt jwt) {
        var userId = jwt.getSubject();
        return ApiResponse.success(jobService.getAllJobs(userId));
    }

    @GetMapping("/{id}")
    public ApiResponse<JobDetailResponse> getJobById(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var userId = jwt.getSubject();
        return ApiResponse.success(jobService.getJobDetail(userId, id));
    }
}
