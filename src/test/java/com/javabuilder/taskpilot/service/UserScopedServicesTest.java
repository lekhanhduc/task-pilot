package com.javabuilder.taskpilot.service;

import com.javabuilder.taskpilot.common.IntegrationType;
import com.javabuilder.taskpilot.common.JobStatus;
import com.javabuilder.taskpilot.common.NotificationType;
import com.javabuilder.taskpilot.dto.internal.GithubSettings;
import com.javabuilder.taskpilot.dto.internal.JiraSettings;
import com.javabuilder.taskpilot.dto.internal.JiraTicket;
import com.javabuilder.taskpilot.dto.internal.NotificationMessage;
import com.javabuilder.taskpilot.dto.request.CreateIntegrationSettingRequest;
import com.javabuilder.taskpilot.dto.request.CreateJobRequest;
import com.javabuilder.taskpilot.dto.request.CreateNotificationSettingRequest;
import com.javabuilder.taskpilot.dto.response.CreateJobResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationSettingResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationStatusResponse;
import com.javabuilder.taskpilot.dto.response.IntegrationVerifyResponse;
import com.javabuilder.taskpilot.dto.response.JobDetailResponse;
import com.javabuilder.taskpilot.dto.response.NotificationSettingResponse;
import com.javabuilder.taskpilot.entity.IntegrationSetting;
import com.javabuilder.taskpilot.entity.Job;
import com.javabuilder.taskpilot.entity.JobStep;
import com.javabuilder.taskpilot.entity.NotificationSetting;
import com.javabuilder.taskpilot.entity.User;
import com.javabuilder.taskpilot.exception.AppException;
import com.javabuilder.taskpilot.exception.ErrorCode;
import com.javabuilder.taskpilot.mapper.IntegrationSettingMapper;
import com.javabuilder.taskpilot.mapper.JobMapper;
import com.javabuilder.taskpilot.mapper.JobStepMapper;
import com.javabuilder.taskpilot.repository.IntegrationSettingRepository;
import com.javabuilder.taskpilot.repository.JobRepository;
import com.javabuilder.taskpilot.repository.JobStepRepository;
import com.javabuilder.taskpilot.repository.NotificationSettingRepository;
import com.javabuilder.taskpilot.repository.UserRepository;
import com.javabuilder.taskpilot.sandbox.WorkspaceManager;
import com.javabuilder.taskpilot.service.external.git.GitHubService;
import com.javabuilder.taskpilot.service.external.jira.JiraService;
import com.javabuilder.taskpilot.agent.FileTools;
import com.javabuilder.taskpilot.service.external.notification.NotificationSender;
import com.javabuilder.taskpilot.service.external.notification.NotificationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.api.io.TempDir;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.context.ApplicationEventPublisher;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserScopedServicesTest {

    @Mock
    private JiraService jiraService;
    @Mock
    private GitHubService gitHubService;
    @Mock
    private JobRepository jobRepository;
    @Mock
    private JobStepRepository jobStepRepository;
    @Mock
    private IntegrationSettingRepository integrationSettingRepository;
    @Mock
    private NotificationSettingRepository notificationSettingRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private ApplicationEventPublisher eventPublisher;
    @Mock
    private NotificationSender discordSender;

    private IntegrationSettingService integrationSettingService;
    private JobService jobService;
    private JobStepService jobStepService;
    private NotificationSettingService notificationSettingService;
    private NotificationService notificationService;

    private User userA;

    @BeforeEach
    void setUp() {
        integrationSettingService = new IntegrationSettingService(
                integrationSettingRepository,
                userRepository,
                new IntegrationSettingMapper(),
                jiraService,
                gitHubService
        );
        jobService = new JobService(
                jiraService,
                jobRepository,
                userRepository,
                new JobMapper(),
                eventPublisher,
                integrationSettingService
        );
        jobStepService = new JobStepService(
                jobRepository,
                jobStepRepository,
                new JobStepMapper()
        );
        notificationSettingService = new NotificationSettingService(
                notificationSettingRepository,
                userRepository,
                List.of(discordSender)
        );
        notificationService = new NotificationService(
                List.of(discordSender),
                notificationSettingRepository
        );

        userA = User.builder()
                .id("user-a")
                .email("a@taskpilot.dev")
                .fullName("User A")
                .password("encoded")
                .build();
    }

    @Test
    void jobs_shouldBeScopedByCurrentUser() {
        Job jobA = Job.builder().id(10L).user(userA).ticketKey("TP-1").ticketTitle("Title").status(JobStatus.PENDING).build();
        when(jobRepository.findAllByUserIdOrderByIdDesc("user-a")).thenReturn(List.of(jobA));
        when(jobRepository.findByIdAndUserId(10L, "user-a")).thenReturn(Optional.of(jobA));
        when(jobRepository.findByIdAndUserId(10L, "user-b")).thenReturn(Optional.empty());

        List<JobDetailResponse> list = jobService.getAllJobs("user-a");
        assertEquals(1, list.size());
        assertEquals(10L, list.getFirst().id());

        assertEquals("TP-1", jobService.getJobDetail("user-a", 10L).ticketKey());
        AppException ex = assertThrows(AppException.class, () -> jobService.getJobDetail("user-b", 10L));
        assertEquals(ErrorCode.JOB_NOT_FOUND, ex.getErrorCode());
    }

    @Test
    void createJob_shouldAttachOwnerAndUseOwnersJiraSettings() {
        IntegrationSetting jiraSetting = IntegrationSetting.builder()
                .id(1L)
                .user(userA)
                .type(IntegrationType.JIRA)
                .settings(Map.of("baseUrl", "https://a.atlassian.net", "email", "a@taskpilot.dev"))
                .secret("jira-secret")
                .build();
        IntegrationSetting githubSetting = IntegrationSetting.builder()
                .id(3L)
                .user(userA)
                .type(IntegrationType.GITHUB)
                .settings(Map.of("repoUrl", "https://github.com/org/repo", "baseBranch", "main"))
                .secret("gh-secret")
                .build();
        JiraTicket ticket = JiraTicket.builder()
                .key("TP-42")
                .summary("Implement feature")
                .issueType("Task")
                .build();

        when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.JIRA))
                .thenReturn(Optional.of(jiraSetting));
        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.GITHUB))
                .thenReturn(Optional.of(githubSetting));
        JiraSettings expectedJira = new JiraSettings("https://a.atlassian.net", "a@taskpilot.dev", "jira-secret");
        when(jiraService.getIssue(expectedJira, "TP-42"))
                .thenReturn(ticket);
        when(jobRepository.save(any(Job.class))).thenAnswer(inv -> {
            Job saved = inv.getArgument(0);
            saved.setId(99L);
            return saved;
        });

        CreateJobResponse response = jobService.createJob("user-a", new CreateJobRequest("TP-42", "do it"));

        assertEquals(99L, response.id());
        assertEquals("TP-42", response.ticketKey());
        verify(jiraService).verifyConnection(expectedJira);
        verify(gitHubService).verifyConnection(new GithubSettings("https://github.com/org/repo", "main", "gh-secret", null, null));
        verify(jobRepository).save(argThat(job -> "user-a".equals(job.getUser().getId())));
    }

    @Test
    void createJob_shouldFailWhenIntegrationsAreMissingOrInvalid() {
        when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.JIRA))
                .thenReturn(Optional.empty());
        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.GITHUB))
                .thenReturn(Optional.empty());

        AppException ex = assertThrows(AppException.class,
                () -> jobService.createJob("user-a", new CreateJobRequest("TP-1", null)));

        assertEquals(ErrorCode.INTEGRATION_VERIFICATION_FAILED, ex.getErrorCode());
        verify(jobRepository, never()).save(any());
    }

    @Test
    void integrationStatusAndVerify_shouldReportReadinessAndConnectivity() {
        IntegrationSetting jiraSetting = IntegrationSetting.builder()
                .id(1L)
                .user(userA)
                .type(IntegrationType.JIRA)
                .settings(Map.of("baseUrl", "https://a.atlassian.net", "email", "a@taskpilot.dev"))
                .secret("jira-secret")
                .build();

        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.JIRA))
                .thenReturn(Optional.of(jiraSetting));
        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.GITHUB))
                .thenReturn(Optional.empty());

        IntegrationStatusResponse missingStatus = integrationSettingService.getStatus("user-a");
        assertFalse(missingStatus.ready());
        assertTrue(missingStatus.jiraConfigured());
        assertFalse(missingStatus.githubConfigured());
        assertEquals(List.of("GITHUB"), missingStatus.missingIntegrations());

        IntegrationSetting githubSetting = IntegrationSetting.builder()
                .id(3L)
                .user(userA)
                .type(IntegrationType.GITHUB)
                .settings(Map.of("repoUrl", "https://github.com/org/repo", "baseBranch", "main"))
                .secret("gh-secret")
                .build();
        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.GITHUB))
                .thenReturn(Optional.of(githubSetting));

        IntegrationStatusResponse readyStatus = integrationSettingService.getStatus("user-a");
        assertTrue(readyStatus.ready());
        assertTrue(readyStatus.missingIntegrations().isEmpty());

        doThrow(new RuntimeException("Bad credentials"))
                .when(gitHubService).verifyConnection(any());

        IntegrationVerifyResponse verifyResponse = integrationSettingService.verifyIntegrations("user-a");
        assertFalse(verifyResponse.valid());
        assertTrue(verifyResponse.jiraValid());
        assertFalse(verifyResponse.githubValid());
    }

    @Test
    void fileToolsAndWorkspaceManager_shouldCreateUserScopedDirectories(@TempDir Path tempDir) throws IOException {
        Path nestedRoot = tempDir.resolve("nested/sandbox-root");
        assertFalse(Files.exists(nestedRoot));

        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.SANDBOX))
                .thenReturn(Optional.of(IntegrationSetting.builder()
                        .type(IntegrationType.SANDBOX)
                        .user(userA)
                        .settings(Map.of("workspaceRoot", nestedRoot.toString()))
                        .build()));
        assertEquals(nestedRoot.toString(), integrationSettingService.getSandboxWorkspaceRoot("user-a"));

        when(integrationSettingRepository.findFirstByUserIdAndType("user-a", IntegrationType.SANDBOX))
                .thenReturn(Optional.empty());
        assertNull(integrationSettingService.getSandboxWorkspaceRoot("user-a"));

        WorkspaceManager realWorkspaceManager = new WorkspaceManager();

        Path workspace = realWorkspaceManager.createWorkspace("user-a", nestedRoot.toString(), 42L);
        assertEquals(nestedRoot.resolve("user-user-a").resolve("job-42"), workspace);
        assertTrue(Files.isDirectory(workspace.getParent()));

        Path fallbackWorkspace = realWorkspaceManager.createWorkspace("user-a", null, 43L);
        Path expectedOsDefaultParent = Path.of(System.getProperty("java.io.tmpdir"), "taskpilot-workspaces")
                .toAbsolutePath()
                .normalize()
                .resolve("user-user-a");
        assertEquals(expectedOsDefaultParent.resolve("job-43"), fallbackWorkspace);
        assertTrue(Files.isDirectory(fallbackWorkspace.getParent()));

        Files.createDirectories(workspace);
        FileTools fileTools = new FileTools(workspace);
        String result = fileTools.createDirectory("src/main/java/newpkg");
        assertTrue(result.startsWith("Directory ready:"));
        assertTrue(Files.isDirectory(workspace.resolve("src/main/java/newpkg")));

        fileTools.writeFile("src/main/java/newpkg/Temp.java", List.of("class Temp {}"));
        assertTrue(Files.exists(workspace.resolve("src/main/java/newpkg/Temp.java")));

        String deletedFileMsg = fileTools.deleteFile("src/main/java/newpkg/Temp.java");
        assertEquals("Deleted file: src/main/java/newpkg/Temp.java", deletedFileMsg);
        assertFalse(Files.exists(workspace.resolve("src/main/java/newpkg/Temp.java")));

        String deletedDirMsg = fileTools.deleteDirectory("src/main/java/newpkg");
        assertEquals("Deleted directory: src/main/java/newpkg", deletedDirMsg);
        assertFalse(Files.exists(workspace.resolve("src/main/java/newpkg")));

        Files.createDirectories(workspace.resolve(".git"));
        assertTrue(fileTools.deleteDirectory(".git").startsWith("Cannot delete protected"));
        assertTrue(fileTools.deleteDirectory(".").startsWith("Cannot delete workspace root"));
    }

    @Test
    void jobSteps_shouldRejectNonOwner() {
        when(jobRepository.existsByIdAndUserId(10L, "user-a")).thenReturn(true);
        when(jobRepository.existsByIdAndUserId(10L, "user-b")).thenReturn(false);
        when(jobStepRepository.findByJobIdOrderByIdAsc(10L)).thenReturn(List.of(JobStep.builder().id(1L).build()));
        when(jobStepRepository.findByIdAndJobUserId(1L, "user-b")).thenReturn(Optional.empty());

        assertEquals(1, jobStepService.getStepsByJobId("user-a", 10L).size());

        AppException stepsEx = assertThrows(AppException.class, () -> jobStepService.getStepsByJobId("user-b", 10L));
        assertEquals(ErrorCode.JOB_NOT_FOUND, stepsEx.getErrorCode());

        AppException stepEx = assertThrows(AppException.class, () -> jobStepService.getStepById("user-b", 1L));
        assertEquals(ErrorCode.JOB_STEP_NOT_FOUND, stepEx.getErrorCode());
    }

    @Test
    void integrationSettings_shouldBeScopedByUser() {
        IntegrationSetting settingA = IntegrationSetting.builder()
                .id(5L)
                .user(userA)
                .type(IntegrationType.GITHUB)
                .name("GitHub A")
                .settings(Map.of("repoUrl", "https://github.com/a/repo"))
                .secret("gh-secret")
                .build();

        when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
        when(integrationSettingRepository.save(any(IntegrationSetting.class))).thenAnswer(inv -> {
            IntegrationSetting saved = inv.getArgument(0);
            saved.setId(5L);
            return saved;
        });
        when(integrationSettingRepository.findAllByUserIdOrderByIdAsc("user-a")).thenReturn(List.of(settingA));
        when(integrationSettingRepository.findByIdAndUserId(5L, "user-b")).thenReturn(Optional.empty());

        IntegrationSettingResponse created = integrationSettingService.createIntegrationSetting(
                "user-a",
                new CreateIntegrationSettingRequest(IntegrationType.GITHUB, "GitHub A", Map.of("repoUrl", "https://github.com/a/repo"), "gh-secret")
        );
        assertEquals(5L, created.id());
        assertTrue(created.hasSecret());
        assertEquals(1, integrationSettingService.getAllIntegrationSetting("user-a", null).size());

        AppException ex = assertThrows(AppException.class, () -> integrationSettingService.getIntegrationSettingById("user-b", 5L));
        assertEquals(ErrorCode.INTEGRATION_NOT_FOUND, ex.getErrorCode());
    }

    @Test
    void notificationSettingsAndDispatch_shouldBeScopedByUser() {
        NotificationSetting settingA = NotificationSetting.builder()
                .id(7L)
                .user(userA)
                .type(NotificationType.DISCORD)
                .name("Discord A")
                .webhookUrl("https://discord.com/api/webhooks/1234567890")
                .enabled(true)
                .build();

        when(userRepository.findById("user-a")).thenReturn(Optional.of(userA));
        when(notificationSettingRepository.save(any(NotificationSetting.class))).thenAnswer(inv -> {
            NotificationSetting saved = inv.getArgument(0);
            saved.setId(7L);
            return saved;
        });
        when(notificationSettingRepository.findAllByUserIdOrderByIdAsc("user-a")).thenReturn(List.of(settingA));
        when(notificationSettingRepository.findByIdAndUserId(7L, "user-b")).thenReturn(Optional.empty());
        when(notificationSettingRepository.findByUserIdAndEnabledTrue("user-a")).thenReturn(List.of(settingA));
        when(discordSender.getType()).thenReturn(NotificationType.DISCORD);

        NotificationSettingResponse created = notificationSettingService.createSetting(
                "user-a",
                new CreateNotificationSettingRequest(NotificationType.DISCORD, "Discord A", "https://discord.com/api/webhooks/1234567890", true, Map.of())
        );
        assertEquals(7L, created.id());
        assertEquals(1, notificationSettingService.getAllSettings("user-a", null).size());

        AppException ex = assertThrows(AppException.class, () -> notificationSettingService.deleteSetting("user-b", 7L));
        assertEquals(ErrorCode.NOTIFICATION_NOT_FOUND, ex.getErrorCode());

        NotificationMessage msg = NotificationMessage.builder()
                .jobId(10L)
                .ticketKey("TP-1")
                .status(JobStatus.SUCCESS)
                .build();
        notificationService.sendNotification("user-a", msg);

        verify(discordSender).send(msg, settingA);
        verify(notificationSettingRepository, never()).findByUserIdAndEnabledTrue("user-b");
    }
}
