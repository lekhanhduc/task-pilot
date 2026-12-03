package com.javabuilder.taskpilot.repository;

import com.javabuilder.taskpilot.entity.NotificationSetting;
import com.javabuilder.taskpilot.common.NotificationType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationSettingRepository extends JpaRepository<NotificationSetting, Long> {

    List<NotificationSetting> findByUserIdAndEnabledTrue(String userId);

    List<NotificationSetting> findAllByUserIdOrderByIdAsc(String userId);

    List<NotificationSetting> findAllByUserIdAndTypeOrderByIdAsc(String userId, NotificationType type);

    Optional<NotificationSetting> findByIdAndUserId(Long id, String userId);
}
