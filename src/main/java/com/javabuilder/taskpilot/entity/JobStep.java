package com.javabuilder.taskpilot.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.javabuilder.taskpilot.common.StepStatus;
import com.javabuilder.taskpilot.common.JobStepType;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "job_steps")
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@Builder
public class JobStep extends BaseEntity{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JsonIgnore
    private Job job;

    @Enumerated(EnumType.STRING)
    private JobStepType jobStepType;

    @Column(name = "summary", length = 510)
    private String summary;

    @Column(columnDefinition = "TEXT")
    private String detail;

    @Enumerated(EnumType.STRING)
    private StepStatus status;

    @Column(name = "started_at", nullable = false)
    private Instant startedAt;

    private Instant finishedAt;
}
