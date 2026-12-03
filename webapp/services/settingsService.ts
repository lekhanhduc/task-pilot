import axiosClient from "@/api/axiosClient";
import { API_ENDPOINTS } from "@/api/apiEndPoint";
import {
  DynamicSettings,
  DEFAULT_SETTINGS,
  IntegrationStatusResponse,
  IntegrationVerifyResponse,
} from "@/types";

interface IntegrationSettingApiItem {
  id: number;
  type: "JIRA" | "GITHUB" | "GITLAB" | "SANDBOX";
  name: string;
  settings: Record<string, string>;
  hasSecret: boolean;
  createdAt: string;
}

export const settingsService = {
  /**
   * Lấy cấu hình từ Backend API (DB - đã mã hóa)
   * Không lưu token/secret vào localStorage
   */
  async getSettings(): Promise<{
    settings: DynamicSettings;
    ids: { jiraId?: number; sandboxId?: number; githubId?: number };
    hasSecret: { jira: boolean; github: boolean };
  }> {
    let settings: DynamicSettings = DEFAULT_SETTINGS;
    const ids: { jiraId?: number; sandboxId?: number; githubId?: number } = {};
    const hasSecret = { jira: false, github: false };

    // Fetch từ Backend API
    try {
      const items = await axiosClient.get<unknown, IntegrationSettingApiItem[]>(
        API_ENDPOINTS.INTEGRATION_SETTINGS
      );

      if (items && Array.isArray(items)) {
        for (const item of items) {
          if (item.type === "JIRA") {
            ids.jiraId = item.id;
            hasSecret.jira = Boolean(item.hasSecret);
            settings = {
              ...settings,
              jira: {
                ...settings.jira,
                baseUrl: item.settings?.baseUrl || settings.jira.baseUrl,
                email: item.settings?.email || settings.jira.email,
              },
            };
          } else if (item.type === "SANDBOX") {
            ids.sandboxId = item.id;
            settings = {
              ...settings,
              sandbox: {
                workspaceRoot: item.settings?.workspaceRoot || "",
              },
            };
          } else if (item.type === "GITHUB") {
            ids.githubId = item.id;
            hasSecret.github = Boolean(item.hasSecret);
            settings = {
              ...settings,
              github: {
                ...settings.github,
                repoUrl: item.settings?.repoUrl || settings.github.repoUrl,
                baseBranch: item.settings?.baseBranch || settings.github.baseBranch,
                committerName: item.settings?.gitName || settings.github.committerName,
                committerEmail: item.settings?.gitEmail || settings.github.committerEmail,
              },
            };
          }
        }
      }
    } catch (err) {
      console.warn("Could not load settings from backend API:", err);
    }

    return { settings, ids, hasSecret };
  },

  /**
   * Lưu cấu hình vào Backend API (không lưu token vào localStorage)
   */
  async saveSettings(
    settings: DynamicSettings,
    ids: { jiraId?: number; sandboxId?: number; githubId?: number },
    currentSecrets: { jira: boolean; github: boolean }
  ): Promise<{
    ids: { jiraId?: number; sandboxId?: number; githubId?: number };
    hasSecret: { jira: boolean; github: boolean };
  }> {
    const updatedIds = { ...ids };
    const updatedSecrets = { ...currentSecrets };

    // 1. Gọi API Jira
    try {
      if (ids.jiraId) {
        const res = await axiosClient.put<unknown, IntegrationSettingApiItem>(
          `${API_ENDPOINTS.INTEGRATION_SETTINGS}/${ids.jiraId}`,
          {
            name: "Jira Integration",
            settings: {
              baseUrl: settings.jira.baseUrl,
              email: settings.jira.email,
            },
            ...(settings.jira.apiToken ? { secret: settings.jira.apiToken } : {}),
          }
        );
        if (typeof res?.hasSecret === "boolean") {
          updatedSecrets.jira = res.hasSecret;
        } else if (settings.jira.apiToken) {
          updatedSecrets.jira = true;
        }
      } else if (settings.jira.apiToken) {
        const res = await axiosClient.post<unknown, IntegrationSettingApiItem>(
          API_ENDPOINTS.INTEGRATION_SETTINGS,
          {
            type: "JIRA",
            name: "Jira Integration",
            settings: {
              baseUrl: settings.jira.baseUrl,
              email: settings.jira.email,
            },
            secret: settings.jira.apiToken,
          }
        );
        if (res?.id) updatedIds.jiraId = res.id;
        updatedSecrets.jira = Boolean(res?.hasSecret ?? true);
      }
    } catch (err) {
      console.error("Failed to save Jira settings to backend:", err);
    }

    // 2. Gọi API GitHub
    try {
      if (ids.githubId) {
        const res = await axiosClient.put<unknown, IntegrationSettingApiItem>(
          `${API_ENDPOINTS.INTEGRATION_SETTINGS}/${ids.githubId}`,
          {
            name: "GitHub Integration",
            settings: {
              repoUrl: settings.github.repoUrl,
              baseBranch: settings.github.baseBranch,
              gitName: settings.github.committerName,
              gitEmail: settings.github.committerEmail,
            },
            ...(settings.github.token ? { secret: settings.github.token } : {}),
          }
        );
        if (typeof res?.hasSecret === "boolean") {
          updatedSecrets.github = res.hasSecret;
        } else if (settings.github.token) {
          updatedSecrets.github = true;
        }
      } else if (settings.github.token) {
        const res = await axiosClient.post<unknown, IntegrationSettingApiItem>(
          API_ENDPOINTS.INTEGRATION_SETTINGS,
          {
            type: "GITHUB",
            name: "GitHub Integration",
            settings: {
              repoUrl: settings.github.repoUrl,
              baseBranch: settings.github.baseBranch,
              gitName: settings.github.committerName,
              gitEmail: settings.github.committerEmail,
            },
            secret: settings.github.token,
          }
        );
        if (res?.id) updatedIds.githubId = res.id;
        updatedSecrets.github = Boolean(res?.hasSecret ?? true);
      }
    } catch (err) {
      console.error("Failed to save GitHub settings to backend:", err);
    }

    // 3. Gọi API Sandbox (tùy chọn — để trống sẽ dùng mặc định theo hệ điều hành của server)
    try {
      const trimmedRoot = settings.sandbox.workspaceRoot.trim();
      if (ids.sandboxId) {
        await axiosClient.put<unknown, IntegrationSettingApiItem>(
          `${API_ENDPOINTS.INTEGRATION_SETTINGS}/${ids.sandboxId}`,
          {
            name: "Sandbox Environment",
            settings: {
              workspaceRoot: trimmedRoot,
            },
          }
        );
      } else if (trimmedRoot) {
        const res = await axiosClient.post<unknown, IntegrationSettingApiItem>(
          API_ENDPOINTS.INTEGRATION_SETTINGS,
          {
            type: "SANDBOX",
            name: "Sandbox Environment",
            settings: {
              workspaceRoot: trimmedRoot,
            },
            secret: "",
          }
        );
        if (res?.id) updatedIds.sandboxId = res.id;
      }
    } catch (err) {
      console.error("Failed to save Sandbox settings to backend:", err);
    }

    return { ids: updatedIds, hasSecret: updatedSecrets };
  },

  async getIntegrationStatus(): Promise<IntegrationStatusResponse> {
    return await axiosClient.get<unknown, IntegrationStatusResponse>(
      API_ENDPOINTS.INTEGRATION_SETTINGS_STATUS
    );
  },

  async verifySettings(): Promise<IntegrationVerifyResponse> {
    return await axiosClient.post<unknown, IntegrationVerifyResponse>(
      API_ENDPOINTS.INTEGRATION_SETTINGS_VERIFY
    );
  },

  /**
   * Khôi phục mặc định
   */
  resetSettings(): DynamicSettings {
    return DEFAULT_SETTINGS;
  },
};
