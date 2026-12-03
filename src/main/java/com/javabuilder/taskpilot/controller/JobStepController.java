package com.javabuilder.taskpilot.controller;

import com.javabuilder.taskpilot.dto.response.ApiResponse;
import com.javabuilder.taskpilot.dto.response.JobStepResponse;
import com.javabuilder.taskpilot.service.JobStepService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/job-steps")
public class JobStepController {

    private final JobStepService jobStepService;

    @GetMapping
    public ApiResponse<List<JobStepResponse>> getStepsByJobId(@AuthenticationPrincipal Jwt jwt, @RequestParam Long jobId) {
        var userId = jwt.getSubject();
        return ApiResponse.success(jobStepService.getStepsByJobId(userId, jobId));
    }

    @GetMapping("/{id}")
    public ApiResponse<JobStepResponse> getStepById(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        var userId = jwt.getSubject();
        return ApiResponse.success(jobStepService.getStepById(userId, id));
    }
}
