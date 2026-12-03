package com.javabuilder.taskpilot.agent;

import com.javabuilder.taskpilot.sandbox.CommandResult;
import com.javabuilder.taskpilot.sandbox.CommandRunner;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

import java.io.IOException;
import java.nio.file.Path;

public class MavenTools {

    private final Path workspace;
    private final CommandRunner commandRunner;

    public MavenTools(Path workspace, CommandRunner commandRunner) {
        this.workspace = workspace.toAbsolutePath().normalize();
        this.commandRunner = commandRunner;
    }

    @Tool(description = "Run a Maven command in project root, e.g. 'test'.")
    public String runMaven(@ToolParam(description = "Maven arguments, e.g. 'test'") String mavenArguments) throws IOException {
        String mavenExecutable = System.getProperty("os.name").toLowerCase().contains("win") ? "mvn.cmd" : "mvn";
        String[] commandTokens = ("mvn " + mavenArguments).trim().split("\\s+");
        commandTokens[0] = mavenExecutable;

        CommandResult commandResult = commandRunner.runCommandWithResult(workspace, commandTokens);
        return "Exit code: " + commandResult.exitCode() + "\n" + commandResult.output();
    }
}
