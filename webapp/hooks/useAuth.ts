import { useEffect, useSyncExternalStore } from "react";
import {
  AiGovernanceConfig,
  AuditActionType,
  AuditLogEntry,
  RepoPolicyItem,
  UserAccount,
  UserRole,
  UserStatus,
} from "@/types";
import {
  INITIAL_AI_GOVERNANCE,
  INITIAL_AUDIT_LOGS,
  INITIAL_MOCK_USERS,
  INITIAL_REPO_POLICIES,
} from "@/data/mockAuthData";
import { authService } from "@/services/authService";
import { tokenStore } from "@/api/tokenStore";

const STORAGE_KEYS = {
  USERS: "taskpilot_mock_users",
  AUDIT_LOGS: "taskpilot_mock_audit_logs",
  GOVERNANCE: "taskpilot_mock_governance",
  REPOS: "taskpilot_mock_repos",
};

export type AuthStatus = "loading" | "authenticated" | "unauthenticated";

interface AuthStateSnapshot {
  authStatus: AuthStatus;
  currentUser: UserAccount | null;
  users: UserAccount[];
  auditLogs: AuditLogEntry[];
  governance: AiGovernanceConfig;
  repoPolicies: RepoPolicyItem[];
}

const SERVER_SNAPSHOT: AuthStateSnapshot = {
  authStatus: "loading",
  currentUser: null,
  users: INITIAL_MOCK_USERS,
  auditLogs: INITIAL_AUDIT_LOGS,
  governance: INITIAL_AI_GOVERNANCE,
  repoPolicies: INITIAL_REPO_POLICIES,
};

let cachedSnapshot: AuthStateSnapshot | null = null;
let initPromise: Promise<void> | null = null;
const listeners = new Set<() => void>();

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function loadClientSnapshot(): AuthStateSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  return {
    authStatus: "loading",
    currentUser: null,
    users: readJson<UserAccount[]>(STORAGE_KEYS.USERS, INITIAL_MOCK_USERS),
    auditLogs: readJson<AuditLogEntry[]>(STORAGE_KEYS.AUDIT_LOGS, INITIAL_AUDIT_LOGS),
    governance: readJson<AiGovernanceConfig>(
      STORAGE_KEYS.GOVERNANCE,
      INITIAL_AI_GOVERNANCE
    ),
    repoPolicies: readJson<RepoPolicyItem[]>(
      STORAGE_KEYS.REPOS,
      INITIAL_REPO_POLICIES
    ),
  };
}

function getSnapshot(): AuthStateSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;
  if (!cachedSnapshot) {
    cachedSnapshot = loadClientSnapshot();
  }
  return cachedSnapshot;
}

function getServerSnapshot(): AuthStateSnapshot {
  return SERVER_SNAPSHOT;
}

function updateSnapshot(updater: (prev: AuthStateSnapshot) => AuthStateSnapshot) {
  const prev = getSnapshot();
  cachedSnapshot = updater(prev);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function ensureAuthInitialized() {
  if (typeof window === "undefined" || initPromise) return;

  tokenStore.registerHandlers({
    onTokenRefreshed: (token) => {
      tokenStore.setAccessToken(token);
    },
    onSessionExpired: () => {
      tokenStore.setAccessToken(null);
      updateSnapshot((prev) => ({
        ...prev,
        authStatus: "unauthenticated",
        currentUser: null,
      }));
    },
  });

  initPromise = authService
    .refresh()
    .then(async (res) => {
      tokenStore.setAccessToken(res.accessToken);
      const user = await authService.getCurrentUser();
      updateSnapshot((prev) => ({
        ...prev,
        authStatus: "authenticated",
        currentUser: user,
      }));
    })
    .catch(() => {
      tokenStore.setAccessToken(null);
      updateSnapshot((prev) => ({
        ...prev,
        authStatus: "unauthenticated",
        currentUser: null,
      }));
    });
}

function createAuditEntry(
  actor: Pick<UserAccount, "fullName" | "email" | "role"> | null,
  action: AuditActionType,
  target: string,
  detail: string,
  status: AuditLogEntry["status"] = "SUCCESS"
): AuditLogEntry {
  return {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: new Date().toISOString(),
    actorName: actor?.fullName ?? "Hệ thống",
    actorEmail: actor?.email ?? "system@taskpilot.dev",
    actorRole: actor?.role ?? "SYSTEM",
    action,
    target,
    detail,
    status,
  };
}

export interface CreateUserInput {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
  department: string;
  tokenQuotaMonthly: number;
}

export function useAuth() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    ensureAuthInitialized();
  }, []);

  const currentUser = state.currentUser;

  const appendAudit = (
    prevLogs: AuditLogEntry[],
    entry: AuditLogEntry
  ): AuditLogEntry[] => {
    const nextLogs = [entry, ...prevLogs].slice(0, 100);
    writeJson(STORAGE_KEYS.AUDIT_LOGS, nextLogs);
    return nextLogs;
  };

  const login = async (
    emailInput: string,
    passwordInput: string
  ): Promise<{ ok: boolean; error?: string; user?: UserAccount }> => {
    try {
      const res = await authService.login(emailInput.trim(), passwordInput);
      tokenStore.setAccessToken(res.accessToken);
      const user = await authService.getCurrentUser();

      updateSnapshot((prev) => ({
        ...prev,
        authStatus: "authenticated",
        currentUser: user,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            user,
            "LOGIN_SUCCESS",
            "Web Console",
            `Đăng nhập thành công (${user.role})`,
            "SUCCESS"
          )
        ),
      }));
      return { ok: true, user };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Đăng nhập thất bại.";
      return { ok: false, error: msg };
    }
  };

  const logout = async () => {
    const actor = currentUser;
    try {
      await authService.logout();
    } catch {
      // clear local auth state even if request fails
    } finally {
      tokenStore.setAccessToken(null);
      updateSnapshot((prev) => ({
        ...prev,
        authStatus: "unauthenticated",
        currentUser: null,
        auditLogs: actor
          ? appendAudit(
              prev.auditLogs,
              createAuditEntry(
                actor,
                "LOGOUT",
                "Web Console",
                "Đã đăng xuất khỏi hệ thống",
                "SUCCESS"
              )
            )
          : prev.auditLogs,
      }));
    }
  };

  const createUser = (input: CreateUserInput): { ok: boolean; error?: string; user?: UserAccount } => {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (state.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, error: "Email này đã tồn tại trong hệ thống." };
    }

    const newUser: UserAccount = {
      id: `usr-${Date.now().toString(36)}`,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      password: input.password,
      role: input.role,
      status: "ACTIVE",
      department: input.department.trim() || "Engineering",
      tokenQuotaMonthly: input.role === "VIEWER" ? 0 : input.tokenQuotaMonthly,
      tokensUsedThisMonth: 0,
      jobsCount: 0,
      createdAt: new Date().toISOString(),
      lastLoginAt: null,
    };

    updateSnapshot((prev) => {
      const nextUsers = [newUser, ...prev.users];
      writeJson(STORAGE_KEYS.USERS, nextUsers);
      return {
        ...prev,
        users: nextUsers,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            currentUser,
            "USER_CREATED",
            newUser.email,
            `Cấp tài khoản mới (${newUser.role}, Quota: ${newUser.tokenQuotaMonthly.toLocaleString()} tokens)`,
            "SUCCESS"
          )
        ),
      };
    });

    return { ok: true, user: newUser };
  };

  const updateUser = (
    userId: number | string,
    patch: Partial<Pick<UserAccount, "fullName" | "role" | "department" | "tokenQuotaMonthly">>
  ) => {
    const targetUser = state.users.find((u) => u.id === userId);
    if (!targetUser) return;

    updateSnapshot((prev) => {
      const nextUsers = prev.users.map((u) =>
        u.id === userId ? { ...u, ...patch } : u
      );
      writeJson(STORAGE_KEYS.USERS, nextUsers);
      return {
        ...prev,
        users: nextUsers,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            currentUser,
            "USER_UPDATED",
            targetUser.email,
            `Cập nhật quyền/thông tin: role=${patch.role ?? targetUser.role}, quota=${(patch.tokenQuotaMonthly ?? targetUser.tokenQuotaMonthly).toLocaleString()}`,
            "SUCCESS"
          )
        ),
      };
    });
  };

  const toggleUserStatus = (userId: number | string) => {
    const targetUser = state.users.find((u) => u.id === userId);
    if (!targetUser || targetUser.id === currentUser?.id) return;

    const nextStatus: UserStatus =
      targetUser.status === "ACTIVE" ? "LOCKED" : "ACTIVE";
    updateSnapshot((prev) => {
      const nextUsers = prev.users.map((u) =>
        u.id === userId ? { ...u, status: nextStatus } : u
      );
      writeJson(STORAGE_KEYS.USERS, nextUsers);
      return {
        ...prev,
        users: nextUsers,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            currentUser,
            nextStatus === "LOCKED" ? "USER_LOCKED" : "USER_UNLOCKED",
            targetUser.email,
            nextStatus === "LOCKED"
              ? "Khóa quyền truy cập tài khoản"
              : "Mở khóa quyền truy cập tài khoản",
            nextStatus === "LOCKED" ? "WARNING" : "SUCCESS"
          )
        ),
      };
    });
  };

  const resetUserPassword = (userId: number | string, newPassword: string) => {
    const targetUser = state.users.find((u) => u.id === userId);
    if (!targetUser) return;

    updateSnapshot((prev) => {
      const nextUsers = prev.users.map((u) =>
        u.id === userId ? { ...u, password: newPassword } : u
      );
      writeJson(STORAGE_KEYS.USERS, nextUsers);
      return {
        ...prev,
        users: nextUsers,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            currentUser,
            "PASSWORD_RESET",
            targetUser.email,
            "Admin cấp lại mật khẩu tạm mới",
            "WARNING"
          )
        ),
      };
    });
  };

  const deleteUser = (userId: number | string) => {
    const targetUser = state.users.find((u) => u.id === userId);
    if (!targetUser || targetUser.id === currentUser?.id) return;

    updateSnapshot((prev) => {
      const nextUsers = prev.users.filter((u) => u.id !== userId);
      writeJson(STORAGE_KEYS.USERS, nextUsers);
      return {
        ...prev,
        users: nextUsers,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            currentUser,
            "USER_LOCKED",
            targetUser.email,
            "Xoá tài khoản khỏi danh sách người dùng",
            "WARNING"
          )
        ),
      };
    });
  };

  const updateGovernance = (nextConfig: AiGovernanceConfig) => {
    updateSnapshot((prev) => {
      writeJson(STORAGE_KEYS.GOVERNANCE, nextConfig);
      return {
        ...prev,
        governance: nextConfig,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            currentUser,
            "POLICY_UPDATED",
            "AI Governance",
            `Cập nhật model mặc định (${nextConfig.defaultModel}), maxTokens=${nextConfig.maxTokensPerJob.toLocaleString()}, maxRetries=${nextConfig.maxRetriesPerJob}`,
            "SUCCESS"
          )
        ),
      };
    });
  };

  const addRepoPolicy = (repoUrl: string, defaultBranch: string) => {
    const newRepo: RepoPolicyItem = {
      id: `repo-${Date.now().toString(36)}`,
      repoUrl: repoUrl.trim(),
      defaultBranch: defaultBranch.trim() || "main",
      allowAutoPr: true,
      protectedBranches: ["main", "production"],
      enabled: true,
    };

    updateSnapshot((prev) => {
      const nextRepos = [newRepo, ...prev.repoPolicies];
      writeJson(STORAGE_KEYS.REPOS, nextRepos);
      return {
        ...prev,
        repoPolicies: nextRepos,
        auditLogs: appendAudit(
          prev.auditLogs,
          createAuditEntry(
            currentUser,
            "POLICY_UPDATED",
            newRepo.repoUrl,
            `Thêm repository được phép vào whitelist (base: ${newRepo.defaultBranch})`,
            "SUCCESS"
          )
        ),
      };
    });
  };

  const toggleRepoPolicy = (repoId: string) => {
    updateSnapshot((prev) => {
      const nextRepos = prev.repoPolicies.map((r) =>
        r.id === repoId ? { ...r, enabled: !r.enabled } : r
      );
      writeJson(STORAGE_KEYS.REPOS, nextRepos);
      return {
        ...prev,
        repoPolicies: nextRepos,
      };
    });
  };

  const toggleRepoAutoPr = (repoId: string) => {
    updateSnapshot((prev) => {
      const nextRepos = prev.repoPolicies.map((r) =>
        r.id === repoId ? { ...r, allowAutoPr: !r.allowAutoPr } : r
      );
      writeJson(STORAGE_KEYS.REPOS, nextRepos);
      return {
        ...prev,
        repoPolicies: nextRepos,
      };
    });
  };

  const removeRepoPolicy = (repoId: string) => {
    updateSnapshot((prev) => {
      const nextRepos = prev.repoPolicies.filter((r) => r.id !== repoId);
      writeJson(STORAGE_KEYS.REPOS, nextRepos);
      return {
        ...prev,
        repoPolicies: nextRepos,
      };
    });
  };

  return {
    hydrated: state.authStatus !== "loading",
    authStatus: state.authStatus,
    currentUser,
    users: state.users,
    auditLogs: state.auditLogs,
    governance: state.governance,
    repoPolicies: state.repoPolicies,
    login,
    logout,
    createUser,
    updateUser,
    toggleUserStatus,
    resetUserPassword,
    deleteUser,
    updateGovernance,
    addRepoPolicy,
    toggleRepoPolicy,
    toggleRepoAutoPr,
    removeRepoPolicy,
  };
}
