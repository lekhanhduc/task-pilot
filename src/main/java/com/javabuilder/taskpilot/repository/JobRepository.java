package com.javabuilder.taskpilot.repository;

import com.javabuilder.taskpilot.entity.Job;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public interface JobRepository extends JpaRepository<Job, Long> {

    interface UserMonthlyStats {
        String getUserId();
        Long getTokensUsed();
        Long getJobsCount();
    }

    List<Job> findAllByUserIdOrderByIdDesc(String userId);

    Optional<Job> findByIdAndUserId(Long id, String userId);

    boolean existsByIdAndUserId(Long id, String userId);

    @EntityGraph(attributePaths = "user")
    Optional<Job> findWithUserById(Long id);

    @Query("""
            SELECT j.user.id AS userId,
                   COALESCE(SUM(j.totalTokens), 0) AS tokensUsed,
                   COUNT(j.id) AS jobsCount
            FROM Job j
            WHERE j.user IS NOT NULL
              AND COALESCE(j.startedAt, j.createdAt) >= :startOfMonth
              AND COALESCE(j.startedAt, j.createdAt) < :endOfMonth
            GROUP BY j.user.id
            """)
    List<UserMonthlyStats> findMonthlyStatsByUser(@Param("startOfMonth") Instant startOfMonth,
                                                  @Param("endOfMonth") Instant endOfMonth);

    @Query("""
            SELECT COALESCE(SUM(j.totalTokens), 0)
            FROM Job j
            WHERE j.user.id = :userId
              AND COALESCE(j.startedAt, j.createdAt) >= :startOfMonth
              AND COALESCE(j.startedAt, j.createdAt) < :endOfMonth
            """)
    Long sumMonthlyTokensByUserId(@Param("userId") String userId,
                                  @Param("startOfMonth") Instant startOfMonth,
                                  @Param("endOfMonth") Instant endOfMonth);
}
