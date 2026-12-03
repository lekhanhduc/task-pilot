"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  RiTerminalBoxLine,
  RiRefreshLine,
  RiLockLine,
  RiMenuLine,
  RiSettings4Line,
  RiArrowRightLine,
} from "react-icons/ri";
import {
  Sidebar,
  Tab,
  JobTriggerForm,
  JobSelectorList,
  JobHeaderCard,
  StepTimeline,
  StepTerminal,
  JobHistoryTable,
  SettingsForm,
  NotificationSettings,
  AdminPanel,
} from "@/components";
import { useJobs, useJobDetail, useSettings, useAuth } from "@/hooks";
import { jobService } from "@/services/jobService";
import { userService } from "@/services/userService";
import { UserAccount, UserTokenUsage } from "@/types";

const emptySubscribe = () => () => {};

function AuthenticatedDashboard({
  currentUser,
  onLogout,
}: {
  currentUser: UserAccount;
  onLogout: () => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tokenUsage, setTokenUsage] = useState<UserTokenUsage | null>(null);

  const { jobs, isLoading: isLoadingJobs, refetchJobs } = useJobs();
  const {
    selectedJob,
    jobSteps,
    activeStepId,
    setActiveStepId,
    isPolling,
    selectJob,
  } = useJobDetail();

  const {
    settings,
    setSettings,
    savedSecrets,
    showTokens,
    saveToast,
    integrationStatus,
    verifyResult,
    isVerifying,
    saveSettings,
    verifySettings,
    resetSettings,
    toggleTokenVisibility,
  } = useSettings();

  useEffect(() => {
    if (jobs.length > 0 && !selectedJob) {
      selectJob(jobs[0]);
    }
  }, [jobs, selectedJob, selectJob]);

  useEffect(() => {
    let cancelled = false;
    userService
      .getMyTokenUsage()
      .then((data) => {
        if (!cancelled) setTokenUsage(data);
      })
      .catch(() => {
        // ignore silent background refresh failures
      });
    return () => {
      cancelled = true;
    };
  }, [currentUser.id, jobs.length, selectedJob?.status, selectedJob?.totalTokens]);

  const handleTriggerJob = async (ticket: string, prompt?: string) => {
    setIsSubmitting(true);
    try {
      const newJob = await jobService.createJob({ ticket, prompt });
      const updatedList = await refetchJobs();
      const created =
        updatedList.find((j) => j.id === newJob.id) ||
        (newJob as unknown as typeof selectedJob);
      if (created) selectJob(created);
      setActiveTab("dashboard");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedStepData =
    jobSteps.find((s) => s.id === activeStepId) ||
    jobSteps[jobSteps.length - 1];

  const tabLabel: Record<Tab, string> = {
    dashboard: "Dashboard",
    history: "Lịch Sử Công Việc",
    settings: "Cài Đặt Tích Hợp",
    notifications: "Cấu Hình Thông Báo",
    admin: "Quản Trị Hệ Thống",
  };

  const canTriggerJob = currentUser.role !== "VIEWER";

  return (
    <div className="flex min-h-screen" style={{ background: "var(--bg)" }}>
      {/* Sidebar */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        jobsCount={jobs.length}
        currentUser={currentUser}
        tokenUsage={tokenUsage}
        onLogout={onLogout}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Panel */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen md:h-screen md:overflow-y-auto">
        {/* Header Bar */}
        <header
          className="px-4 sm:px-6 py-3 border-b flex items-center justify-between gap-2 sticky top-0 z-40 bg-white"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="btn-icon md:hidden -ml-1.5"
              title="Mở menu"
              aria-label="Mở menu"
            >
              <RiMenuLine className="w-4 h-4" />
            </button>
            <span className="font-bold text-sm tracking-tight text-zinc-900 shrink-0">
              TaskPilot
            </span>
            <span className="text-zinc-300 shrink-0">/</span>
            <span className="text-xs font-medium text-zinc-500 truncate">
              {tabLabel[activeTab]}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {isPolling && (
              <div
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border"
                style={{
                  background: "var(--running-bg)",
                  borderColor: "var(--running-border)",
                  color: "var(--running)",
                }}
              >
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-blue-500"></span>
                </span>
                Đang đồng bộ
              </div>
            )}

            <button
              onClick={refetchJobs}
              className="btn-icon"
              title="Làm mới trạng thái"
              aria-label="Làm mới trạng thái"
            >
              <RiRefreshLine className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-3.5 sm:p-5 lg:p-6">
          <div className="w-full max-w-[1600px] mx-auto space-y-4">
            {integrationStatus &&
              !integrationStatus.ready &&
              activeTab !== "settings" &&
              currentUser.role !== "VIEWER" && (
                <div className="bg-white border border-zinc-200 rounded-xl px-4 py-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                      <RiSettings4Line className="w-4 h-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold text-zinc-900">
                          Cần hoàn tất Cấu Hình Hệ Thống trước khi khởi chạy AI Agent
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px]">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-medium ${
                            integrationStatus.jiraConfigured
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-zinc-100 text-zinc-600 border-zinc-200"
                          }`}
                        >
                          <Image
                            src="/logos/jira.webp"
                            alt="Jira"
                            width={12}
                            height={12}
                            className="rounded-xs object-contain"
                          />
                          Jira: {integrationStatus.jiraConfigured ? "Đã cấu hình" : "Chưa cấu hình"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border font-medium ${
                            integrationStatus.githubConfigured
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-zinc-100 text-zinc-600 border-zinc-200"
                          }`}
                        >
                          <Image
                            src="/logos/github.png"
                            alt="GitHub"
                            width={12}
                            height={12}
                            className="rounded-xs object-contain"
                          />
                          GitHub: {integrationStatus.githubConfigured ? "Đã kết nối" : "Chưa cấu hình"}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("settings")}
                    className="btn btn-primary btn-sm shrink-0 self-start sm:self-center"
                  >
                    <span>Cấu hình ngay</span>
                    <RiArrowRightLine className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

            {/* Dashboard Tab */}
            {activeTab === "dashboard" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                {/* Left Column */}
                <div className="lg:col-span-4 2xl:col-span-3 space-y-4">
                  {canTriggerJob ? (
                    <JobTriggerForm
                      onSubmit={handleTriggerJob}
                      isSubmitting={isSubmitting}
                    />
                  ) : (
                    <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs space-y-2">
                      <div className="flex items-center gap-2 text-xs font-semibold text-zinc-800">
                        <RiLockLine className="w-4 h-4 text-amber-500" />
                        <span>Chế độ chỉ xem (Viewer)</span>
                      </div>
                      <p className="text-xs text-zinc-500 leading-relaxed">
                        Tài khoản của bạn chỉ có quyền theo dõi tiến độ và lịch sử PR. Liên hệ Admin nếu cần cấp quyền khởi chạy AI Agent.
                      </p>
                    </div>
                  )}
                  <JobSelectorList
                    jobs={jobs}
                    selectedJobId={selectedJob?.id}
                    isLoading={isLoadingJobs}
                    onSelectJob={selectJob}
                    onRefresh={refetchJobs}
                  />
                </div>

                {/* Right Column */}
                <div className="lg:col-span-8 2xl:col-span-9 space-y-3.5">
                  {selectedJob ? (
                    <>
                      <JobHeaderCard
                        job={selectedJob}
                        steps={jobSteps}
                        isPolling={isPolling}
                      />
                      <StepTimeline
                        steps={jobSteps}
                        jobStatus={selectedJob.status}
                        activeStepId={activeStepId}
                        onSelectStep={setActiveStepId}
                      />
                      <StepTerminal step={selectedStepData} />
                    </>
                  ) : (
                    <div
                      className="flex flex-col items-center justify-center h-80 rounded-xl border border-dashed text-center p-8 bg-white"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center mb-3 text-zinc-400">
                        <RiTerminalBoxLine className="w-6 h-6" />
                      </div>
                      <h3 className="text-sm font-semibold text-zinc-800 mb-1">
                        Chưa chọn tác vụ nào
                      </h3>
                      <p className="text-xs text-zinc-400 max-w-sm">
                        Nhập mã Jira Ticket ở bên trái để khởi chạy AI Agent hoặc chọn một job từ danh sách.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* History Tab */}
            {activeTab === "history" && (
              <JobHistoryTable
                jobs={jobs}
                onRefresh={refetchJobs}
                onSelectJob={(job) => {
                  selectJob(job);
                  setActiveTab("dashboard");
                }}
              />
            )}

            {/* Settings Tab */}
            {activeTab === "settings" && currentUser.role !== "VIEWER" && (
              <SettingsForm
                settings={settings}
                setSettings={setSettings}
                savedSecrets={savedSecrets}
                showTokens={showTokens}
                saveToast={saveToast}
                isVerifying={isVerifying}
                verifyResult={verifyResult}
                onSave={saveSettings}
                onVerify={verifySettings}
                onReset={resetSettings}
                onToggleToken={toggleTokenVisibility}
              />
            )}

            {/* Notifications Tab */}
            {activeTab === "notifications" && currentUser.role !== "VIEWER" && (
              <NotificationSettings />
            )}

            {/* Admin Console Tab */}
            {activeTab === "admin" && currentUser.role === "ADMIN" && (
              <AdminPanel />
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default function TaskPilotPage() {
  const router = useRouter();
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const { authStatus, currentUser, logout } = useAuth();

  useEffect(() => {
    if (isMounted && authStatus === "unauthenticated") {
      router.replace("/login");
    }
  }, [isMounted, authStatus, router]);

  if (!isMounted || authStatus !== "authenticated" || !currentUser) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <AuthenticatedDashboard
      currentUser={currentUser}
      onLogout={handleLogout}
    />
  );
}
