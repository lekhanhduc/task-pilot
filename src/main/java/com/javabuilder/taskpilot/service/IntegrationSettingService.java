package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.IntegrationType;
import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import com.javabuilder.taskpilot.dto.request.CreateIntegrationSettingRequest;
import com.javabuilder.taskpilot.dto.request.UpdateIntegrationSettingRequest;
import com.javabuilder.taskpilot.dto.response.IntegrationSettingResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationStatusResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationVerifyResponse;
import com.javabuilder.taskpilot.entity.IntegrationSetting;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.mapper.IntegrationSettingMapper;
import com.javabuilder.taskpilot.repository.IntegrationSettingRepository;
import com.javabuilder.taskpilot.repository.UserRepository;
import com.javabuilder.taskpilot.service.external.git.GitHubService;
import com.javabuilder.taskpilot.service.external.jira.JiraService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
@Slf4j(topic = "INTEGRATION-SETTING-SERVICE")
public class IntegrationSettingService {

    private final IntegrationSettingRepository integrationSettingRepository;
    private final UserRepository userRepository;
    private final IntegrationSettingMapper integrationSettingMapper;
    private final JiraService jiraService;
    private final GitHubService gitHubService;

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional(rollbackFor = Exception.class)
    public IntegrationSettingResponse createIntegrationSetting(String userId, CreateIntegrationSettingRequest request) {
        if (request.type() != IntegrationType.SANDBOX && !StringUtils.hasText(request.secret())) {
            throw new AppException(ErrorCode.INTEGRATION_NOT_CONFIGURED, "Secret is required for " + request.type());
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_FOUND));
        IntegrationSetting setting = integrationSettingMapper.toIntegrationSetting(user, request);
        integrationSettingRepository.save(setting);
        return integrationSettingMapper.toIntegrationSettingResponse(setting);
    }

    @Transactional(readOnly = true)
    public IntegrationSettingResponse getIntegrationSettingById(String userId, Long id) {
        IntegrationSetting integrationSetting = integrationSettingRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new AppException(ErrorCode.INTEGRATION_NOT_FOUND));
        return integrationSettingMapper.toIntegrationSettingResponse(integrationSetting);
    }

    @Transactional(readOnly = true)
    public List<IntegrationSettingResponse> getAllIntegrationSetting(String userId, IntegrationType type) {
        List<IntegrationSetting> settings = type == null
                ? integrationSettingRepository.findAllByUserIdOrderByIdAsc(userId)
                : integrationSettingRepository.findAllByUserIdAndTypeOrderByIdAsc(userId, type);
        return settings.stream()
                .map(integrationSettingMapper::toIntegrationSettingResponse)
                .toList();
    }

    @PreAuthorize("hasAnyAuthority('ADMIN', 'DEVELOPER')")
    @Transactional(rollbackFor = Exception.class)
    public IntegrationSettingResponse updateIntegrationSettingById(String userId, Long id, UpdateIntegrationSettingRequest request) {
        IntegrationSetting setting = integrationSettingRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new AppException(ErrorCode.INTEGRATION_NOT_FOUND));
        integrationSettingMapper.update(setting, request);
        return integrationSettingMapper.toIntegrationSettingResponse(setting);
    }

    @Transactional(readOnly = true)
    public IntegrationStatusResponse getStatus(String userId) {
        boolean jiraConfigured = integrationSettingRepository.findFirstByUserIdAndType(userId, IntegrationType.JIRA)
                .map(integrationSettingMapper::isJiraConfigured)
                .orElse(false);

        boolean githubConfigured = integrationSettingRepository.findFirstByUserIdAndType(userId, IntegrationType.GITHUB)
                .map(integrationSettingMapper::isGithubConfigured)
                .orElse(false);

        List<String> missing = new ArrayList<>();
        if (!jiraConfigured) {
            missing.add("JIRA");
        }
        if (!githubConfigured) {
            missing.add("GITHUB");
        }

        boolean ready = jiraConfigured && githubConfigured;
        String message = ready
                ? "Jira and GitHub configurations are ready."
                : "Missing integration configuration: " + String.join(", ", missing)
                + ". Please configure them in Settings before starting a job.";

        return IntegrationStatusResponse.builder()
                .ready(ready)
                .jiraConfigured(jiraConfigured)
                .githubConfigured(githubConfigured)
                .missingIntegrations(missing)
                .message(message)
                .build();
    }

    public IntegrationVerifyResponse verifyIntegrations(String userId) {
        String jiraError = verifyProvider(userId, IntegrationType.JIRA);
        String githubError = verifyProvider(userId, IntegrationType.GITHUB);

        boolean jiraValid = jiraError == null;
        boolean githubValid = githubError == null;
        boolean valid = jiraValid && githubValid;

        String message = valid
                ? "Jira and GitHub configurations are valid and ready."
                : Stream.of(jiraError, githubError).filter(Objects::nonNull).collect(Collectors.joining(" | "));

        return IntegrationVerifyResponse.builder()
                .valid(valid)
                .jiraValid(jiraValid)
                .githubValid(githubValid)
                .jiraMessage(jiraValid ? "Jira connection verified" : jiraError)
                .githubMessage(githubValid ? "GitHub connection verified" : githubError)
                .message(message)
                .build();
    }

    @Transactional(readOnly = true)
    public JiraSettings getJira(String userId) {
        IntegrationSetting setting = integrationSettingRepository
                .findFirstByUserIdAndType(userId, IntegrationType.JIRA)
                .orElseThrow(() -> new AppException(ErrorCode.INTEGRATION_NOT_FOUND));
        return integrationSettingMapper.toJiraSettings(setting);
    }

    @Transactional(readOnly = true)
    public GithubSettings getGithub(String userId) {
        IntegrationSetting setting = integrationSettingRepository
                .findFirstByUserIdAndType(userId, IntegrationType.GITHUB)
                .orElseThrow(() -> new AppException(ErrorCode.INTEGRATION_NOT_FOUND));
        return integrationSettingMapper.toGithubSettings(setting);
    }

    @Transactional(readOnly = true)
    public String getSandboxWorkspaceRoot(String userId) {
        return integrationSettingRepository
                .findFirstByUserIdAndType(userId, IntegrationType.SANDBOX)
                .map(IntegrationSetting::getSettings)
                .map(map -> map.get("workspaceRoot"))
                .filter(StringUtils::hasText)
                .orElse(null);
    }

    private String verifyProvider(String userId, IntegrationType type) {
        IntegrationSetting setting = integrationSettingRepository.findFirstByUserIdAndType(userId, type)
                .orElse(null);

        if (setting == null) {
            return type + " configuration is incomplete";
        }

        boolean isJira = type == IntegrationType.JIRA;
        boolean configured = isJira
                ? integrationSettingMapper.isJiraConfigured(setting)
                : integrationSettingMapper.isGithubConfigured(setting);
        if (!configured) {
            return type + " configuration is incomplete";
        }

        try {
            if (isJira) {
                jiraService.verifyConnection(integrationSettingMapper.toJiraSettings(setting));
            } else {
                gitHubService.verifyConnection(integrationSettingMapper.toGithubSettings(setting));
            }
            return null;
        } catch (Exception ex) {
            log.warn("{} verification failed for user {}: {}", type, userId, ex.getMessage());
            return type + " verification failed: " + ex.getMessage();
        }
    }
}
