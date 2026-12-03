package com.javabuilder.taskpilot.util;

import java.nio.file.Files;
import java.nio.file.Path;

public final class FileUtils {

    private FileUtils() {
    }

    public static String validateDirectory(Path directoryPath, String relativePath) {
        if (!Files.exists(directoryPath)) {
            return "Directory '" + relativePath + "' does not exist.";
        }
        if (!Files.isDirectory(directoryPath)) {
            return "'" + relativePath + "' is a file, not a directory. Please use readFile instead.";
        }
        return null;
    }

    public static String validateFile(Path filePath, String relativePath) {
        if (Files.isDirectory(filePath)) {
            return "'" + relativePath + "' is a directory, not a file. Please use listFiles instead.";
        }
        if (!Files.exists(filePath)) {
            return "File '" + relativePath + "' does not exist.";
        }
        return null;
    }
}
