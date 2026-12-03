package com.javabuilder.taskpilot;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;

@SpringBootApplication
@EnableJpaAuditing
public class TaskPilotApplication {

    static void main(String[] args) {
        SpringApplication.run(TaskPilotApplication.class, args);
    }

}
