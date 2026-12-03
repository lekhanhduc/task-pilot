package com.javabuilder.taskpilot.configuration;

import org.springframework.amqp.core.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class RabbitMQConfiguration {

    public static final String JOB_EXCHANGE = "taskpilot.job.exchange";
    public static final String JOB_QUEUE = "taskpilot.job.run.queue";
    public static final String JOB_ROUTING_KEY = "job.run";

    @Bean
    DirectExchange jobExchange() {
        return new DirectExchange(JOB_EXCHANGE);
    }

    @Bean
    Queue jobQueue() {
        return QueueBuilder.durable(JOB_QUEUE).build();
    }

    @Bean
    Binding jobBinding(Queue jobQueue, DirectExchange jobExchange) {
        return BindingBuilder.bind(jobQueue)
                .to(jobExchange)
                .with(JOB_ROUTING_KEY);
    }
}
