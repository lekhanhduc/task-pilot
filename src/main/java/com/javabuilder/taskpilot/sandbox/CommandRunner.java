package com.javabuilder.taskpilot.sandbox;

import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Path;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.TimeUnit;

@Component
@Slf4j(topic = "COMMAND-RUNNER")
public class CommandRunner {

    private static final long COMMAND_TIMEOUT_MINUTES = 5;

    public String runCommand(Path workingDir, String... command) throws IOException {
        ProcessBuilder processBuilder = new ProcessBuilder(command)
                .directory(workingDir.toFile())
                .redirectErrorStream(true);
        processBuilder.environment().put("GIT_TERMINAL_PROMPT", "0");

        Process process = processBuilder.start();
        CompletableFuture<String> outputFuture = CompletableFuture.supplyAsync(() -> readOutput(process));

        try {
            if (!process.waitFor(COMMAND_TIMEOUT_MINUTES, TimeUnit.MINUTES)) {
                process.destroyForcibly();
                throw new AppException(ErrorCode.COMMAND_TIMEOUT, describe(command));
            }
            String output = outputFuture.get();
            if (process.exitValue() != 0) {
                throw new AppException(ErrorCode.COMMAND_FAILED, describe(command));
            }
            return output;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            process.destroyForcibly();
            throw new AppException(ErrorCode.COMMAND_INTERRUPTED, describe(command), e);
        } catch (ExecutionException e) {
            throw new AppException(ErrorCode.COMMAND_OUTPUT_ERROR, describe(command), e);
        }
    }

    public CommandResult runCommandWithResult(Path workingDir, String... command) throws IOException {
        ProcessBuilder processBuilder = new ProcessBuilder(command)
                .directory(workingDir.toFile())
                .redirectErrorStream(true);
        processBuilder.environment().put("GIT_TERMINAL_PROMPT", "0");

        Process process = processBuilder.start();
        CompletableFuture<String> outputFuture = CompletableFuture.supplyAsync(() -> readOutput(process));

        try {
            if (!process.waitFor(COMMAND_TIMEOUT_MINUTES, TimeUnit.MINUTES)) {
                process.destroyForcibly();
                throw new AppException(ErrorCode.COMMAND_TIMEOUT, describe(command));
            }
            return CommandResult.builder()
                    .exitCode(process.exitValue())
                    .output(outputFuture.get())
                    .build();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            process.destroyForcibly();
            throw new AppException(ErrorCode.COMMAND_INTERRUPTED, describe(command), e);
        } catch (ExecutionException e) {
            throw new AppException(ErrorCode.COMMAND_OUTPUT_ERROR, describe(command), e);
        }
    }

    private String describe(String[] command) {
        return command.length > 1 ? command[0] + " " + command[1] : command[0];
    }

    private String readOutput(Process process) {
        try {
            return new String(process.getInputStream().readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            log.error("Failed to read output from process {}", e.getMessage());
            return "";
        }
    }
}
