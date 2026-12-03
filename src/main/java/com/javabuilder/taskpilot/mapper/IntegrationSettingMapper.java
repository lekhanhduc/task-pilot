package com.javabuilder.taskpilot.mapper;

import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import com.javabuilder.taskpilot.dto.request.CreateIntegrationSettingRequest;
import com.javabuilder.taskpilot.dto.request.UpdateIntegrationSettingRequest;
import com.javabuilder.taskpilot.dto.response.IntegrationSettingResponse;
import com.javabuilder.taskpilot.entity.IntegrationSetting;
import com.javabuilder.taskpilot.entity.User;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.util.HashMap;
import java.util.Map;

@Component
public class IntegrationSettingMapper {

    public IntegrationSetting toIntegrationSetting(User user, CreateIntegrationSettingRequest request) {
        return IntegrationSetting.builder()
                .user(user)
                .type(request.type())
                .name(request.name())
                .settings(request.settings() == null ? new HashMap<>() : new HashMap<>(request.settings()))
                .secret(request.secret())
                .build();
    }

    public void update(IntegrationSetting setting, UpdateIntegrationSettingRequest request) {
        if (StringUtils.hasText(request.name())) {
            setting.setName(request.name());
        }
        if (request.settings() != null) {
            setting.getSettings().putAll(request.settings());
        }
        if (StringUtils.hasText(request.secret())) {
            setting.setSecret(request.secret());
        }
    }

    public IntegrationSettingResponse toIntegrationSettingResponse(IntegrationSetting setting) {
        return IntegrationSettingResponse.builder()
                .id(setting.getId())
                .type(setting.getType())
                .name(setting.getName())
                .settings(setting.getSettings())
                .hasSecret(StringUtils.hasText(setting.getSecret()))
                .build();
    }

    public boolean isJiraConfigured(IntegrationSetting setting) {
        if (setting == null || setting.getSettings() == null) {
            return false;
        }
        Map<String, String> map = setting.getSettings();
        return StringUtils.hasText(map.get("baseUrl"))
                && StringUtils.hasText(map.get("email"))
                && StringUtils.hasText(setting.getSecret());
    }

    public boolean isGithubConfigured(IntegrationSetting setting) {
        if (setting == null || setting.getSettings() == null || !StringUtils.hasText(setting.getSecret())) {
            return false;
        }
        GithubSettings githubSettings = toGithubSettings(setting);
        return githubSettings.hasValidRepoUrl() && StringUtils.hasText(githubSettings.baseBranch());
    }

    public JiraSettings toJiraSettings(IntegrationSetting setting) {
        Map<String, String> map = setting.getSettings() == null ? Map.of() : setting.getSettings();
        return new JiraSettings(map.get("baseUrl"), map.get("email"), setting.getSecret());
    }

    public GithubSettings toGithubSettings(IntegrationSetting setting) {
        Map<String, String> map = setting.getSettings() == null ? Map.of() : setting.getSettings();
        return new GithubSettings(
                map.get("repoUrl"),
                map.getOrDefault("baseBranch", "main"),
                setting.getSecret(),
                map.get("gitName"),
                map.get("gitEmail")
        );
    }
}
