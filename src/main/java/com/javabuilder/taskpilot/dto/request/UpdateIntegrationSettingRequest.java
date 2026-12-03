package com.javabuilder.taskpilot.dto.request;

import java.util.Map;

public record UpdateIntegrationSettingRequest(
        String name,
        Map<String, String> settings,
        String secret
) {}
