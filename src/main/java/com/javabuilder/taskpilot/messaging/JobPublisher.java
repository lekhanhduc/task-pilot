package com.javabuilder.taskpilot.messaging;

import com.javabuilder.taskpilot.configuration.RabbitMQConfiguration;
import com.javabuilder.taskpilot.dto.event.JobCreatedEvent;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@RequiredArgsConstructor
@Slf4j(topic = "JOB-PUBLISHER")
public class JobPublisher {

    private final RabbitTemplate rabbitTemplate;

    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onJobCreated(JobCreatedEvent event) {
        rabbitTemplate.convertAndSend(
                RabbitMQConfiguration.JOB_EXCHANGE,
                RabbitMQConfiguration.JOB_ROUTING_KEY,
                event.jobId()
        );
        log.info("Send message success to RabbitMQ with jobId: {}", event.jobId());
    }
}
