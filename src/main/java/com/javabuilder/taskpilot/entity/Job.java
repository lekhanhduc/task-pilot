package com.javabuilder.taskpilot.entity;

import com.javabuilder.taskpilot.common.JobStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "jobs")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class Job extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @Column(name = "ticket_key")
    private String ticketKey;

    @Column(name = "ticket_title")
    private String ticketTitle;

    @Column(columnDefinition = "TEXT")
    private String ticketDescription;

    @Column(name = "ticket_type", length = 30)
    private String ticketType;

    @Column(columnDefinition = "TEXT")
    private String userPrompt;

    @Enumerated(EnumType.STRING)
    private JobStatus status;

    @Column(name = "branch_name", length = 100)
    private String branchName;

    @Column(name = "pull_request_url", length = 510)
    private String pullRequestUrl;

    @Column(columnDefinition = "TEXT")
    private String errorMessage;

    @Column(name = "total_tokens", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long totalTokens;

    @Column(name = "total_input", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long totalInput;

    @Column(name = "total_output", nullable = false, columnDefinition = "BIGINT DEFAULT 0")
    private long totalOutput;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "finished_at")
    private Instant finishedAt;
}
