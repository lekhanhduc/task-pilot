package com.javabuilder.taskpilot.dto.request;

import jakarta.validation.constraints.NotBlank;

public record CreateJobRequest(

        @NotBlank(message = "Ticket cannot be blank")
        String ticket,

        String prompt
) {
}
