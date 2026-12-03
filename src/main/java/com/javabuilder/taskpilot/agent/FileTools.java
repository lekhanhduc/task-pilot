package com.javabuilder.taskpilot.agent;

import com.javabuilder.taskpilot.util.FileUtils;
import org.jspecify.annotations.NonNull;
import org.springframework.ai.tool.annotation.Tool;
import org.springframework.ai.tool.annotation.ToolParam;

import java.io.IOException;
import java.nio.file.FileVisitResult;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.SimpleFileVisitor;
import java.nio.file.attribute.BasicFileAttributes;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

public class FileTools {

    private static final Set<String> BLOCKED_DIRECTORIES = Set.of("target", "node_modules", ".git", "build");

    private final Path workspace;

    public FileTools(Path workspace) {
        this.workspace = workspace.toAbsolutePath().normalize();
    }

    @Tool(description = "List files in a directory. Use '.' for project root.")
    public String listFiles(@ToolParam(description = "Relative directory path") String relativePath) {
        Path directoryPath = toSafePath(relativePath);
        String validationError = FileUtils.validateDirectory(directoryPath, relativePath);
        if (validationError != null) {
            return validationError;
        }

        try (Stream<Path> fileStream = Files.list(directoryPath)) {
            return fileStream
                    .filter(currentPath -> !BLOCKED_DIRECTORIES.contains(currentPath.getFileName().toString()))
                    .map(currentPath -> {
                        Path relativeToWorkspace = workspace.relativize(currentPath);
                        if (Files.isDirectory(currentPath)) {
                            return relativeToWorkspace + "/";
                        }
                        return relativeToWorkspace.toString();
                    })
                    .sorted()
                    .collect(Collectors.joining("\n"));
        } catch (IOException ioException) {
            return "Cannot list '" + relativePath + "': " + ioException.getMessage();
        }
    }

    @Tool(description = "Read a file. Each line is prefixed with its line number.")
    public String readFile(@ToolParam(description = "Relative file path") String relativePath) {
        Path filePath = toSafePath(relativePath);
        String validationError = FileUtils.validateFile(filePath, relativePath);
        if (validationError != null) {
            return validationError;
        }

        try {
            List<String> contentLines = Files.readAllLines(filePath);
            return IntStream.range(0, contentLines.size())
                    .mapToObj(lineIndex -> (lineIndex + 1) + ": " + contentLines.get(lineIndex))
                    .collect(Collectors.joining("\n"));
        } catch (IOException ioException) {
            return "Cannot read '" + relativePath + "': " + ioException.getMessage();
        }
    }

    @Tool(description = "Create a directory (including missing parent directories) if it does not exist.")
    public String createDirectory(@ToolParam(description = "Relative directory path") String relativePath) {
        Path directoryPath = toSafePath(relativePath);
        if (Files.exists(directoryPath) && !Files.isDirectory(directoryPath)) {
            return "Cannot create directory '" + relativePath + "': a file with that name already exists.";
        }
        try {
            Files.createDirectories(directoryPath);
            String relative = workspace.relativize(directoryPath).toString();
            return "Directory ready: " + (relative.isEmpty() ? "." : relative);
        } catch (IOException ioException) {
            return "Cannot create directory '" + relativePath + "': " + ioException.getMessage();
        }
    }

    @Tool(description = "Write a file (create new or overwrite). Pass content as an array of lines.")
    public String writeFile(@ToolParam(description = "Relative file path") String relativePath,
                            @ToolParam(description = "File content, one line per array element") List<String> contentLines) throws IOException {
        Path targetFilePath = toSafePath(relativePath);
        Path parent = targetFilePath.getParent();
        if (parent != null) {
            Files.createDirectories(parent);
        }
        Files.write(targetFilePath, contentLines);
        return "Written " + contentLines.size() + " lines to " + relativePath;
    }

    @Tool(description = "Delete a file in the workspace.")
    public String deleteFile(@ToolParam(description = "Relative file path") String relativePath) {
        Path filePath = toSafePath(relativePath);
        if (isProtectedPath(filePath)) {
            return "Cannot delete protected path: " + relativePath;
        }
        String validationError = FileUtils.validateFile(filePath, relativePath);
        if (validationError != null) {
            return validationError;
        }

        try {
            Files.delete(filePath);
            return "Deleted file: " + relativePath;
        } catch (IOException ioException) {
            return "Cannot delete file '" + relativePath + "': " + ioException.getMessage();
        }
    }

    @Tool(description = "Delete a directory and all its contents in the workspace.")
    public String deleteDirectory(@ToolParam(description = "Relative directory path") String relativePath) {
        Path directoryPath = toSafePath(relativePath);
        if (directoryPath.equals(workspace)) {
            return "Cannot delete workspace root directory.";
        }
        if (isProtectedPath(directoryPath)) {
            return "Cannot delete protected directory: " + relativePath;
        }
        String validationError = FileUtils.validateDirectory(directoryPath, relativePath);
        if (validationError != null) {
            return validationError;
        }

        try {
            Files.walkFileTree(directoryPath, new SimpleFileVisitor<>() {
                @Override
                @NonNull
                public FileVisitResult visitFile(@NonNull Path file, @NonNull BasicFileAttributes attrs) throws IOException {
                    Files.delete(file);
                    return FileVisitResult.CONTINUE;
                }

                @Override
                @NonNull
                public FileVisitResult postVisitDirectory(@NonNull Path dir, IOException exc) throws IOException {
                    if (exc != null) {
                        throw exc;
                    }
                    Files.delete(dir);
                    return FileVisitResult.CONTINUE;
                }
            });
            return "Deleted directory: " + relativePath;
        } catch (IOException ioException) {
            return "Cannot delete directory '" + relativePath + "': " + ioException.getMessage();
        }
    }

    @Tool(description = "Search a keyword in all files. Returns file: text.")
    public String grep(@ToolParam(description = "Keyword") String keyword) throws IOException {
        try (Stream<Path> pathStream = Files.walk(workspace)) {
            String searchResult = pathStream
                    .filter(Files::isRegularFile)
                    .filter(currentFilePath -> !currentFilePath.toString().contains(".git"))
                    .flatMap(currentFilePath -> {
                        try {
                            return Files.readAllLines(currentFilePath)
                                    .stream()
                                    .filter(fileLine -> fileLine.contains(keyword))
                                    .map(fileLine -> workspace.relativize(currentFilePath) + ": " + fileLine.trim());
                        } catch (IOException _) {
                            return Stream.empty();
                        }
                    })
                    .limit(50)
                    .collect(Collectors.joining("\n"));
            return searchResult.isEmpty() ? "No match" : searchResult;
        }
    }

    private boolean isProtectedPath(Path targetPath) {
        Path relative = workspace.relativize(targetPath);
        for (Path segment : relative) {
            if (BLOCKED_DIRECTORIES.contains(segment.toString())) {
                return true;
            }
        }
        return false;
    }

    private Path toSafePath(String relativePath) {
        Path resolvedPath = workspace.resolve(relativePath).normalize();
        if (!resolvedPath.startsWith(workspace)) {
            throw new SecurityException("Access denied: Path outside workspace");
        }
        return resolvedPath;
    }
}
