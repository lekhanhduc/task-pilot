package com.javabuilder.taskpilot.repository;

import com.javabuilder.taskpilot.common.IntegrationType;
import com.javabuilder.taskpilot.entity.IntegrationSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IntegrationSettingRepository extends JpaRepository<IntegrationSetting, Long> {

    List<IntegrationSetting> findAllByUserIdOrderByIdAsc(String userId);

    List<IntegrationSetting> findAllByUserIdAndTypeOrderByIdAsc(String userId, IntegrationType type);

    Optional<IntegrationSetting> findByIdAndUserId(Long id, String userId);

    Optional<IntegrationSetting> findFirstByUserIdAndType(String userId, IntegrationType type);

    boolean existsByUserIdAndType(String userId, IntegrationType type);
}
