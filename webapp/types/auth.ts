export type UserRole = "ADMIN" | "DEVELOPER" | "VIEWER";

export type UserStatus = "ACTIVE" | "LOCKED";

export interface UserAccount {
  id: number | string;
  fullName: string;
  email: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  department?: string;
  tokenQuotaMonthly: number;
  tokensUsedThisMonth: number;
  jobsCount?: number;
  createdAt?: string;
  lastLoginAt: string | null;
}

export interface AuthResponsePayload {
  userId: string;
  accessToken: string;
  role: UserRole;
}

export interface UserTokenUsage {
  userId: string;
  fullName: string;
  email: string;
  month: string;
  tokensUsedThisMonth: number;
  tokenQuotaMonthly: number;
  remainingTokens: number;
  usagePercentage: number;
}

export type AuditActionType =
  | "LOGIN_SUCCESS"
  | "LOGIN_FAILED"
  | "LOGOUT"
  | "USER_CREATED"
  | "USER_UPDATED"
  | "USER_LOCKED"
  | "USER_UNLOCKED"
  | "PASSWORD_RESET"
  | "JOB_TRIGGERED"
  | "SETTINGS_UPDATED"
  | "POLICY_UPDATED";

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorEmail: string;
  actorRole: UserRole | "SYSTEM";
  action: AuditActionType;
  target: string;
  detail: string;
  status: "SUCCESS" | "WARNING" | "BLOCKED";
}

export interface AiGovernanceConfig {
  defaultModel: string;
  allowedModels: string[];
  maxTokensPerJob: number;
  maxRetriesPerJob: number;
  maxConcurrentJobs: number;
  monthlyBudgetUsd: number;
  requirePrReview: boolean;
}

export interface RepoPolicyItem {
  id: string;
  repoUrl: string;
  defaultBranch: string;
  allowAutoPr: boolean;
  protectedBranches: string[];
  enabled: boolean;
}
