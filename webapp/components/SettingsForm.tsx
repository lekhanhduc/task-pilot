import React, { useState } from "react";
import Image from "next/image";
import {
  RiSaveLine,
  RiRefreshLine,
  RiEyeLine,
  RiEyeOffLine,
  RiArrowDownSLine,
  RiArrowRightSLine,
  RiCheckboxCircleFill,
  RiExternalLinkLine,
  RiGitBranchLine,
  RiLinkM,
  RiMailLine,
  RiKey2Line,
  RiFolderOpenLine,
  RiUserLine,
  RiAtLine,
  RiShieldCheckLine,
  RiErrorWarningLine,
  RiLoader4Line,
  RiWindowsLine,
  RiAppleLine,
  RiUbuntuLine,
} from "react-icons/ri";
import { DynamicSettings, IntegrationVerifyResponse } from "@/types";

type SandboxOs = "windows" | "macos" | "linux";

const SANDBOX_OS_PRESETS: Record<
  SandboxOs,
  {
    label: string;
    rootPlaceholder: string;
    roots: string[];
  }
> = {
  windows: {
    label: "Windows",
    rootPlaceholder: "VD: D:/taskpilot-workspaces (để trống = mặc định theo OS)",
    roots: ["D:/taskpilot-workspaces", "C:/taskpilot-workspaces"],
  },
  macos: {
    label: "macOS",
    rootPlaceholder: "VD: /Users/Shared/taskpilot-workspaces (để trống = mặc định theo OS)",
    roots: ["/Users/Shared/taskpilot-workspaces", "/tmp/taskpilot-workspaces"],
  },
  linux: {
    label: "Linux",
    rootPlaceholder: "VD: /var/tmp/taskpilot-workspaces (để trống = mặc định theo OS)",
    roots: ["/var/tmp/taskpilot-workspaces", "/tmp/taskpilot-workspaces"],
  },
};

function detectInitialOs(): SandboxOs {
  if (typeof navigator === "undefined") return "windows";
  const ua = navigator.userAgent.toLowerCase();
  if (ua.includes("mac")) return "macos";
  if (ua.includes("linux")) return "linux";
  return "windows";
}

interface SettingsFormProps {
  settings: DynamicSettings;
  setSettings: React.Dispatch<React.SetStateAction<DynamicSettings>>;
  savedSecrets?: { jira: boolean; github: boolean };
  showTokens: { jira: boolean; github: boolean };
  saveToast: boolean;
  isVerifying?: boolean;
  verifyResult?: IntegrationVerifyResponse | null;
  onSave: () => void;
  onReset: () => void;
  onVerify?: () => void;
  onToggleToken: (key: "jira" | "github") => void;
}

function FieldLabel({
  children,
  required,
}: {
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
      {children}
      {required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

function FieldInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full bg-zinc-50 hover:bg-white border border-zinc-200 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 rounded-lg px-3 py-2 text-xs text-zinc-900 outline-none transition-all ${
        props.className || ""
      }`}
    />
  );
}

function FieldHint({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] text-zinc-400 mt-1.5">{children}</p>;
}

export const SettingsForm: React.FC<SettingsFormProps> = ({
  settings,
  setSettings,
  savedSecrets = { jira: false, github: false },
  showTokens,
  saveToast,
  isVerifying = false,
  verifyResult = null,
  onSave,
  onReset,
  onVerify,
  onToggleToken,
}) => {
  const [openSections, setOpenSections] = useState<{
    jira: boolean;
    sandbox: boolean;
    github: boolean;
  }>({ jira: false, sandbox: false, github: false });
  const [selectedOs, setSelectedOs] = useState<SandboxOs>(detectInitialOs);

  const activeOsPreset = SANDBOX_OS_PRESETS[selectedOs];

  const handleSelectOs = (os: SandboxOs) => {
    setSelectedOs(os);
    const preset = SANDBOX_OS_PRESETS[os];
    const allKnownRoots = Object.values(SANDBOX_OS_PRESETS).flatMap((p) => p.roots);
    const currentRoot = settings.sandbox.workspaceRoot.trim();

    if (!currentRoot || allKnownRoots.includes(currentRoot)) {
      setSettings({
        ...settings,
        sandbox: {
          ...settings.sandbox,
          workspaceRoot: preset.roots[0],
        },
      });
    }
  };

  const toggleSection = (key: "jira" | "sandbox" | "github") => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isJiraConfigured = Boolean(
    settings.jira.baseUrl &&
      settings.jira.email &&
      (settings.jira.apiToken || savedSecrets.jira)
  );
  const isSandboxConfigured = Boolean(settings.sandbox.workspaceRoot.trim());
  const isGithubConfigured = Boolean(
    settings.github.repoUrl && (settings.github.token || savedSecrets.github)
  );

  const sections = [
    {
      key: "jira" as const,
      title: "Atlassian Jira Cloud",
      desc: "Kết nối REST API để đọc thông tin Ticket và gửi cập nhật bình luận",
      logo: "/logos/jira.webp",
      configured: isJiraConfigured,
      configuredLabel: "Đã cấu hình",
      unconfiguredLabel: "Chưa cấu hình",
    },
    {
      key: "sandbox" as const,
      title: "Sandbox & Thư Mục Thực Thi",
      desc: "Thư mục làm việc cho Agent clone repo và chạy test (tùy chọn — để trống dùng mặc định theo OS)",
      logo: "/logos/sanbox.png",
      configured: isSandboxConfigured,
      configuredLabel: "Tùy chỉnh",
      unconfiguredLabel: "Mặc định theo OS",
    },
    {
      key: "github" as const,
      title: "GitHub Repository & Pull Request",
      desc: "Kho lưu trữ Git từ xa, nhánh cơ sở và Token để mở Pull Request",
      logo: "/logos/github.png",
      configured: isGithubConfigured,
      configuredLabel: "Đã kết nối",
      unconfiguredLabel: "Chưa kết nối",
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto space-y-5">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-200 gap-4">
        <div>
          <h2 className="text-base font-bold text-zinc-900 tracking-tight">
            Cấu Hình Hệ Thống
          </h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Thiết lập thông số kết nối Atlassian Jira, Sandbox và GitHub
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {saveToast && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold rounded-lg animate-fade-in">
              <RiCheckboxCircleFill className="w-3.5 h-3.5 text-emerald-500" />
              Đã lưu thành công
            </div>
          )}
          {onVerify && (
            <button
              type="button"
              onClick={onVerify}
              disabled={isVerifying}
              className="btn btn-secondary btn-sm disabled:opacity-60"
            >
              {isVerifying ? (
                <RiLoader4Line className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RiShieldCheckLine className="w-3.5 h-3.5 text-indigo-600" />
              )}
              {isVerifying ? "Đang kiểm tra..." : "Kiểm tra kết nối"}
            </button>
          )}
          <button
            type="button"
            onClick={onReset}
            className="btn btn-secondary btn-sm"
          >
            <RiRefreshLine className="w-3.5 h-3.5" />
            Đặt Lại
          </button>
          <button
            type="button"
            onClick={onSave}
            className="btn btn-primary btn-sm"
          >
            <RiSaveLine className="w-3.5 h-3.5" />
            Lưu Cấu Hình
          </button>
        </div>
      </div>

      {/* Verification Status Result */}
      {verifyResult && (
        <div className="bg-white border border-zinc-200 rounded-xl px-4 py-3.5 shadow-xs space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-900">
            {verifyResult.valid ? (
              <RiCheckboxCircleFill className="w-4 h-4 text-emerald-500 shrink-0" />
            ) : (
              <RiErrorWarningLine className="w-4 h-4 text-red-500 shrink-0" />
            )}
            <span>{verifyResult.message}</span>
          </div>
          <div className="flex flex-wrap gap-2 text-[11px]">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium ${
                verifyResult.jiraValid
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              <Image
                src="/logos/jira.webp"
                alt="Jira"
                width={13}
                height={13}
                className="rounded-xs object-contain"
              />
              {verifyResult.jiraMessage}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border font-medium ${
                verifyResult.githubValid
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-red-50 text-red-700 border-red-200"
              }`}
            >
              <Image
                src="/logos/github.png"
                alt="GitHub"
                width={13}
                height={13}
                className="rounded-xs object-contain"
              />
              {verifyResult.githubMessage}
            </span>
          </div>
        </div>
      )}

      {/* Accordions */}
      <div className="space-y-3">
        {sections.map(
          ({
            key,
            title,
            desc,
            logo,
            configured,
            configuredLabel,
            unconfiguredLabel,
          }) => (
            <div
              key={key}
              className="border border-zinc-200 rounded-xl bg-white overflow-hidden shadow-xs"
            >
              <button
                type="button"
                onClick={() => toggleSection(key)}
                className="w-full px-5 py-3.5 flex items-center justify-between hover:bg-zinc-50/70 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center shrink-0 p-1.5">
                    <Image
                      src={logo}
                      alt={title}
                      width={22}
                      height={22}
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-zinc-900">
                        {title}
                      </span>
                      {configured ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full">
                          <RiCheckboxCircleFill className="w-3 h-3 text-emerald-500" />
                          {configuredLabel}
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-zinc-100 text-zinc-500 border border-zinc-200 rounded-full">
                          {unconfiguredLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 mt-0.5">{desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-zinc-400 shrink-0 ml-3">
                  {openSections[key] ? (
                    <RiArrowDownSLine className="w-4 h-4 text-zinc-600" />
                  ) : (
                    <RiArrowRightSLine className="w-4 h-4 text-zinc-400" />
                  )}
                </div>
              </button>

              {/* Jira Fields */}
              {openSections.jira && key === "jira" && (
                <div className="p-5 border-t border-zinc-100 space-y-4 bg-zinc-50/40">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <FieldLabel required>Jira Base URL</FieldLabel>
                      <div className="relative">
                        <RiLinkM className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type="url"
                          value={settings.jira.baseUrl}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              jira: { ...settings.jira, baseUrl: e.target.value },
                            })
                          }
                          placeholder="https://your-domain.atlassian.net"
                          className="pl-9"
                        />
                      </div>
                      <FieldHint>
                        Đường dẫn Cloud Atlassian gốc của tổ chức bạn
                      </FieldHint>
                    </div>
                    <div>
                      <FieldLabel required>Jira Email Tài Khoản</FieldLabel>
                      <div className="relative">
                        <RiMailLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type="email"
                          value={settings.jira.email}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              jira: { ...settings.jira, email: e.target.value },
                            })
                          }
                          placeholder="developer@company.com"
                          className="pl-9"
                        />
                      </div>
                      <FieldHint>Email xác thực quyền Atlassian</FieldHint>
                    </div>
                    <div>
                      <FieldLabel required>Jira API Token</FieldLabel>
                      <div className="relative">
                        <RiKey2Line className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type={showTokens.jira ? "text" : "password"}
                          value={settings.jira.apiToken}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              jira: { ...settings.jira, apiToken: e.target.value },
                            })
                          }
                          placeholder={
                            savedSecrets.jira
                              ? "•••••••••••••••••••••••• (đã lưu trong DB)"
                              : "Nhập API Token Jira..."
                          }
                          className="pl-9 pr-10 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => onToggleToken("jira")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition-colors"
                        >
                          {showTokens.jira ? (
                            <RiEyeOffLine className="w-4 h-4" />
                          ) : (
                            <RiEyeLine className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <FieldHint>
                        {settings.jira.apiToken || savedSecrets.jira ? (
                          <span className="text-emerald-600">
                            ✓ Token đã được lưu trong DB (mã hóa) — để trống để giữ nguyên
                          </span>
                        ) : (
                          <>
                            Nhập token mới hoặc để trống để giữ token hiện tại. Tạo tại{" "}
                            <a
                              href="https://id.atlassian.com/manage-profile/security/api-tokens"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                            >
                              id.atlassian.com
                              <RiExternalLinkLine className="w-3 h-3" />
                            </a>
                          </>
                        )}
                      </FieldHint>
                    </div>
                  </div>
                </div>
              )}

              {/* Sandbox Fields */}
              {openSections.sandbox && key === "sandbox" && (
                <div className="p-5 border-t border-zinc-100 space-y-4 bg-zinc-50/40">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-200/70">
                    <div>
                      <p className="text-xs font-semibold text-zinc-700">
                        Chọn gợi ý theo Hệ điều hành
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        Không bắt buộc — để trống hệ thống sẽ tự dùng thư mục tạm mặc định theo OS
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1 p-1 bg-white border border-zinc-200 rounded-lg self-start sm:self-center">
                      {(
                        [
                          { id: "windows", label: "Windows", Icon: RiWindowsLine },
                          { id: "macos", label: "macOS", Icon: RiAppleLine },
                          { id: "linux", label: "Linux", Icon: RiUbuntuLine },
                        ] as const
                      ).map(({ id, label, Icon }) => {
                        const active = selectedOs === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => handleSelectOs(id)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                              active
                                ? "bg-indigo-600 text-white"
                                : "text-zinc-600 hover:bg-zinc-100"
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <FieldLabel>Đường Dẫn Sandbox Root (Tùy chọn)</FieldLabel>
                    <div className="relative">
                      <RiFolderOpenLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                      <FieldInput
                        type="text"
                        value={settings.sandbox.workspaceRoot}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            sandbox: {
                              ...settings.sandbox,
                              workspaceRoot: e.target.value,
                            },
                          })
                        }
                        placeholder={activeOsPreset.rootPlaceholder}
                        className="pl-9 font-mono"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-2">
                      <span className="text-[11px] text-zinc-400">
                        Gợi ý ({activeOsPreset.label}):
                      </span>
                      {activeOsPreset.roots.map((pathOption) => (
                        <button
                          key={pathOption}
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              sandbox: {
                                ...settings.sandbox,
                                workspaceRoot: pathOption,
                              },
                            })
                          }
                          className={`px-2 py-0.5 rounded-md border text-[11px] font-mono transition-colors ${
                            settings.sandbox.workspaceRoot === pathOption
                              ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                              : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300"
                          }`}
                        >
                          {pathOption}
                        </button>
                      ))}
                      {settings.sandbox.workspaceRoot && (
                        <button
                          type="button"
                          onClick={() =>
                            setSettings({
                              ...settings,
                              sandbox: {
                                ...settings.sandbox,
                                workspaceRoot: "",
                              },
                            })
                          }
                          className="px-2 py-0.5 rounded-md border border-zinc-200 bg-white text-[11px] text-zinc-500 hover:text-zinc-700 transition-colors"
                        >
                          Dùng mặc định OS
                        </button>
                      )}
                    </div>
                    <FieldHint>
                      Mỗi Job tự tạo thư mục con user-&#123;userId&#125;/job-&#123;jobId&#125; (tạo mới nếu chưa có) và tự động dọn dẹp sau khi chạy xong.
                    </FieldHint>
                  </div>
                </div>
              )}

              {/* GitHub Fields */}
              {openSections.github && key === "github" && (
                <div className="p-5 border-t border-zinc-100 space-y-4 bg-zinc-50/40">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel required>GitHub Repo URL</FieldLabel>
                      <div className="relative">
                        <RiLinkM className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type="url"
                          value={settings.github.repoUrl}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              github: {
                                ...settings.github,
                                repoUrl: e.target.value,
                              },
                            })
                          }
                          placeholder="https://github.com/org/repo"
                          className="pl-9"
                        />
                      </div>
                      <FieldHint>Địa chỉ HTTPS kho mã nguồn</FieldHint>
                    </div>
                    <div>
                      <FieldLabel required>Base Branch</FieldLabel>
                      <div className="relative">
                        <RiGitBranchLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type="text"
                          value={settings.github.baseBranch}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              github: {
                                ...settings.github,
                                baseBranch: e.target.value,
                              },
                            })
                          }
                          placeholder="main hoặc master"
                          className="pl-9 font-mono"
                        />
                      </div>
                      <FieldHint>Nhánh gốc để tạo branch và gửi PR</FieldHint>
                    </div>
                    <div className="md:col-span-2">
                      <FieldLabel required>
                        GitHub Personal Access Token (PAT)
                      </FieldLabel>
                      <div className="relative">
                        <RiKey2Line className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type={showTokens.github ? "text" : "password"}
                          value={settings.github.token}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              github: {
                                ...settings.github,
                                token: e.target.value,
                              },
                            })
                          }
                          placeholder={
                            savedSecrets.github
                              ? "•••••••••••••••••••••••• (đã lưu trong DB)"
                              : "ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                          }
                          className="pl-9 pr-10 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => onToggleToken("github")}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700 transition-colors"
                        >
                          {showTokens.github ? (
                            <RiEyeOffLine className="w-4 h-4" />
                          ) : (
                            <RiEyeLine className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      <FieldHint>
                        {settings.github.token || savedSecrets.github ? (
                          <span className="text-emerald-600">
                            ✓ Token đã được lưu trong DB (mã hóa) — để trống để giữ nguyên
                          </span>
                        ) : (
                          <>
                            Cần quyền{" "}
                            <code className="bg-zinc-100 px-1 py-0.5 rounded text-[10px]">
                              repo
                            </code>{" "}
                            (Contents read/write, Pull requests write)
                          </>
                        )}
                      </FieldHint>
                    </div>
                    <div>
                      <FieldLabel>Tên Người Tạo Commit</FieldLabel>
                      <div className="relative">
                        <RiUserLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type="text"
                          value={settings.github.committerName}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              github: {
                                ...settings.github,
                                committerName: e.target.value,
                              },
                            })
                          }
                          placeholder="TaskPilot Agent"
                          className="pl-9"
                        />
                      </div>
                    </div>
                    <div>
                      <FieldLabel>Email Người Tạo Commit</FieldLabel>
                      <div className="relative">
                        <RiAtLine className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                        <FieldInput
                          type="email"
                          value={settings.github.committerEmail}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              github: {
                                ...settings.github,
                                committerEmail: e.target.value,
                              },
                            })
                          }
                          placeholder="agent@taskpilot.local"
                          className="pl-9"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
};
