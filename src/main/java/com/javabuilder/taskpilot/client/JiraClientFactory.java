package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.support.RestClientAdapter;
import org.springframework.web.service.invoker.HttpServiceProxyFactory;

@Component
public class JiraClientFactory {

    public JiraClient create(JiraSettings jiraSettings) {
        RestClient restClient = RestClient.builder()
                .baseUrl(jiraSettings.baseUrl())
                .defaultHeaders(h -> h.setBasicAuth(jiraSettings.email(), jiraSettings.apiToken()))
                .defaultHeader("Accept", "application/json")
                .build();

        return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(restClient))
                .build()
                .createClient(JiraClient.class);
    }

}