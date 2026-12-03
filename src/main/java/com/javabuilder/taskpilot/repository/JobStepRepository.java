package com.javabuilder.taskpilot.repository;

import com.javabuilder.taskpilot.entity.JobStep;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface JobStepRepository extends JpaRepository<JobStep, Long> {
    List<JobStep> findByJobIdOrderByIdAsc(Long jobId);

    Optional<JobStep> findByIdAndJobUserId(Long id, String userId);
}
