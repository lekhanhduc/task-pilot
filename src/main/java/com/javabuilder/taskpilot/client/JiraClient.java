package com.javabuilder.taskpilot.client;

import com.javabuilder.taskpilot.dto.response.JiraIssueResponse;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.service.annotation.GetExchange;
import org.springframework.web.service.annotation.HttpExchange;
import org.springframework.web.service.annotation.PostExchange;

import java.util.Map;

@HttpExchange("/rest/api/2")
public interface JiraClient {

    @GetExchange("/myself")
    Map<String, Object> getCurrentUser();

    @GetExchange("/issue/{key}")
    JiraIssueResponse getIssue(@PathVariable("key") String ticketKey, @RequestParam String fields);

    @PostExchange("/issue/{key}/comment")
    void addComment(@PathVariable("key") String ticketKey, @RequestBody Map<String, String> body);
}
