package com.javabuilder.taskpilot.sandbox;

import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import lombok.NonNull;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.attribute.BasicFileAttributes;

@Component
@Slf4j(topic = "SANDBOX-MANAGER")
public class WorkspaceManager {

    private static final String USER_DIR_PREFIX = "user-";
    private static final String WORKSPACE_PREFIX = "job-";
    private static final String DEFAULT_SANDBOX_DIR = "taskpilot-workspaces";

    public Path createWorkspace(String userId, String sandboxPath, Long jobId) throws IOException {
        if (!StringUtils.hasText(userId)) {
            throw new AppException(ErrorCode.USER_NOT_FOUND, "User id is required to create workspace");
        }
        Path rootDirectory = (StringUtils.hasText(sandboxPath)
                ? Path.of(sandboxPath.trim())
                : Path.of(System.getProperty("java.io.tmpdir"), DEFAULT_SANDBOX_DIR))
                .toAbsolutePath()
                .normalize();
        Path userWorkspaceDir = rootDirectory.resolve(USER_DIR_PREFIX + userId.trim());
        if (Files.exists(userWorkspaceDir) && !Files.isDirectory(userWorkspaceDir)) {
            throw new AppException(ErrorCode.INTEGRATION_VERIFICATION_FAILED, "Sandbox parent path is a file, not a directory: " + userWorkspaceDir);
        }
        Files.createDirectories(userWorkspaceDir);

        Path jobWorkspace = userWorkspaceDir.resolve(WORKSPACE_PREFIX + jobId);
        deleteWorkspace(jobWorkspace);
        return jobWorkspace;
    }

    public void deleteWorkspace(Path workspace) {
        if (!Files.exists(workspace)) {
            return;
        }
        try {
            Files.walkFileTree(workspace, new SimpleFileVisitor<>() {
                @Override
                @NonNull
                public FileVisitResult visitFile(@NonNull Path file, @NonNull BasicFileAttributes attrs) throws IOException {
                    try {
                        Files.setAttribute(file, "dos:readonly", false);
                    } catch (UnsupportedOperationException _) {
                        log.warn("Cannot set dos:readonly attribute for file {}", file);
                    }
                    Files.delete(file);
                    return FileVisitResult.CONTINUE;
                }

                @Override
                @NonNull
                public FileVisitResult postVisitDirectory(@NonNull Path dir, IOException e) throws IOException {
                    Files.delete(dir);
                    return FileVisitResult.CONTINUE;
                }
            });
        } catch (IOException e) {
            log.warn("Cannot delete workspace {}", workspace, e);
        }
    }
}