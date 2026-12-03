package com.javabuilder.taskpilot.agent;

import com.javabuilder.taskpilot.sandbox.CommandResult;
import com.javabuilder.taskpilot.sandbox.CommandRunner;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.Path;

@Component
@RequiredArgsConstructor
public class CodeVerifier {

    private final CommandRunner commandRunner;

    public CommandResult verify(Path workspace) throws IOException {
        String mavenExecutable = System.getProperty("os.name").toLowerCase().contains("win") ? "mvn.cmd" : "mvn";
        return commandRunner.runCommandWithResult(workspace, mavenExecutable, "test");
    }
}
