export interface JiraSettings {
  baseUrl: string;
  email: string;
  apiToken: string;
}

export interface SandboxSettings {
  workspaceRoot: string;
}

export interface GitHubSettings {
  repoUrl: string;
  baseBranch: string;
  token: string;
  committerName: string;
  committerEmail: string;
}

export interface EmailSettings {
  recipients: string;
  enabled: boolean;
}

export interface DynamicSettings {
  jira: JiraSettings;
  sandbox: SandboxSettings;
  github: GitHubSettings;
  email: EmailSettings;
}

export interface IntegrationStatusResponse {
  ready: boolean;
  jiraConfigured: boolean;
  githubConfigured: boolean;
  missingIntegrations: string[];
  message: string;
}

export interface IntegrationVerifyResponse {
  valid: boolean;
  jiraValid: boolean;
  githubValid: boolean;
  jiraMessage: string;
  githubMessage: string;
  message: string;
}

export const DEFAULT_SETTINGS: DynamicSettings = {
  jira: {
    baseUrl: "",
    email: "",
    apiToken: "",
  },
  sandbox: {
    workspaceRoot: "",
  },
  github: {
    repoUrl: "",
    baseBranch: "main",
    token: "",
    committerName: "",
    committerEmail: "",
  },
  email: {
    recipients: "",
    enabled: false,
  },
};
