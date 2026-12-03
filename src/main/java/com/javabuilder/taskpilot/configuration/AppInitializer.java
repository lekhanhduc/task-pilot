package com.javabuilder.taskpilot.configuration;

import com.javabuilder.taskpilot.common.UserRole;
import com.javabuilder.taskpilot.common.UserStatus;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.jspecify.annotations.NonNull;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j(topic = "APP-INIT")
public class AppInitializer implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(@NonNull ApplicationArguments args) {
        seedDefaultAdminIfAbsent();
    }

    private void seedDefaultAdminIfAbsent() {
        if (userRepository.count() > 0) {
            return;
        }
        User admin = User.builder()
                .fullName("System Administrator")
                .email("admin@taskpilot.dev")
                .password(passwordEncoder.encode("123456"))
                .role(UserRole.ADMIN)
                .status(UserStatus.ACTIVE)
                .tokenQuotaMonthly(50_000_000L)
                .build();
        userRepository.save(admin);
        log.info("Seeded default ADMIN account: email=admin@taskpilot.dev (please change password after first login).");
    }
}