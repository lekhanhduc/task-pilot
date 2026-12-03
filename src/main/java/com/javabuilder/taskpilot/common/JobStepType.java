package com.javabuilder.taskpilot.common;

public enum JobStepType {
    FETCH_JIRA,
    SETUP_SANDBOX,
    CALL_AGENT,
    RUN_TEST,
    COMMIT_PUSH,
    CREATE_PR,
    UPDATE_JIRA,
    SEND_NOTIFICATION
}