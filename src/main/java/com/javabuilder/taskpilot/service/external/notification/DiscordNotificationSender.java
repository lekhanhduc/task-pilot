package com.javabuilder.taskpilot.service.external.notification;

import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.entity.NotificationSetting;
import com.javabuilder.taskpilot.util.NotificationUtils;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Component
@Slf4j(topic = "DISCORD-NOTIFICATION")
public class DiscordNotificationSender implements NotificationSender {

    private final RestClient restClient = RestClient.create();

    @Override
    public NotificationType getType() {
        return NotificationType.DISCORD;
    }

    @Override
    public void send(NotificationMessage message, NotificationSetting setting) {
        String webhookUrl = setting.getWebhookUrl();
        if (webhookUrl == null || webhookUrl.isBlank()) {
            log.warn("Discord notification setting '{}' has no webhook URL configured", setting.getName());
            return;
        }

        Map<String, Object> requestPayload = Map.of(
                "username", "TaskPilot",
                "embeds", List.of(createDiscordEmbed(message))
        );

        restClient.post()
                .uri(webhookUrl)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestPayload)
                .retrieve()
                .toBodilessEntity();

        log.info("Successfully sent Discord notification for Job {}", message.jobId());
    }

    private Map<String, Object> createDiscordEmbed(NotificationMessage message) {
        String ticketLabel = (message.ticketTitle() != null && !message.ticketTitle().isBlank())
                ? message.ticketKey() + " - " + message.ticketTitle()
                : message.ticketKey();

        List<Map<String, Object>> embedFields = new ArrayList<>();
        embedFields.add(Map.of("name", "Ticket", "value", ticketLabel, "inline", true));
        embedFields.add(Map.of("name", "Status", "value", message.isSuccess() ? "Successful" : "Failed", "inline", true));

        Map<String, Object> embed = new HashMap<>();
        embed.put("title", NotificationUtils.buildSubject(NotificationType.DISCORD, message));
        embed.put("color", message.isSuccess() ? 0x10B981 : 0xEF4444);
        embed.put("fields", embedFields);

        if (message.hasPullRequestUrl()) {
            embedFields.add(Map.of("name", "Pull Request", "value", "[Review Pull Request](" + message.pullRequestUrl() + ")", "inline", false));
            embed.put("url", message.pullRequestUrl());
        }

        String description = NotificationUtils.buildDescription(message);
        if (description != null) {
            embed.put("description", description);
        }

        return embed;
    }
}
