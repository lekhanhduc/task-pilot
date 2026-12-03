import React from "react";
import {
  RiCheckboxCircleFill,
  RiLoader4Line,
  RiCloseCircleFill,
  RiRefreshLine,
  RiFileTextLine,
  RiFolderOpenLine,
  RiRobotLine,
  RiFlaskLine,
  RiGitCommitLine,
  RiGitPullRequestLine,
  RiMessage2Line,
  RiNotification3Line,
  RiArrowRightLine,
} from "react-icons/ri";
import type { IconType } from "react-icons";
import { JobStatus, JobStep, JobStepType, STEP_METAS } from "@/types";

interface StepTimelineProps {
  steps: JobStep[];
  jobStatus?: JobStatus;
  activeStepId: number | null;
  onSelectStep: (id: number) => void;
}

const ICON_MAP: Record<string, IconType> = {
  FileText: RiFileTextLine,
  FolderGit2: RiFolderOpenLine,
  Bot: RiRobotLine,
  FlaskConical: RiFlaskLine,
  GitCommit: RiGitCommitLine,
  GitPullRequest: RiGitPullRequestLine,
  MessageSquare: RiMessage2Line,
  Bell: RiNotification3Line,
};

const NEXT_STEP_MAP: Record<string, JobStepType> = {
  FETCH_JIRA: "SETUP_SANDBOX",
  SETUP_SANDBOX: "CALL_AGENT",
  CALL_AGENT: "RUN_TEST",
  RUN_TEST: "COMMIT_PUSH",
  COMMIT_PUSH: "CREATE_PR",
  CREATE_PR: "UPDATE_JIRA",
  UPDATE_JIRA: "SEND_NOTIFICATION",
};

function inferPendingStepType(steps: JobStep[]): { type: JobStepType; isRetry: boolean } | null {
  if (steps.length === 0) {
    return { type: "FETCH_JIRA", isRetry: false };
  }
  const lastStep = steps[steps.length - 1];
  if (lastStep.jobStepType === "RUN_TEST" && lastStep.status === "FAILED") {
    return { type: "CALL_AGENT", isRetry: true };
  }
  const nextType = NEXT_STEP_MAP[lastStep.jobStepType];
  return nextType ? { type: nextType, isRetry: false } : null;
}

export const StepTimeline: React.FC<StepTimelineProps> = ({
  steps,
  jobStatus,
  activeStepId,
  onSelectStep,
}) => {
  const isJobActive = jobStatus === "RUNNING" || jobStatus === "PENDING";
  const hasRunningStep = steps.some((s) => s.status === "RUNNING");
  const inferredNext = isJobActive && !hasRunningStep ? inferPendingStepType(steps) : null;

  if (steps.length === 0 && !inferredNext) {
    return null;
  }

  const groupedSteps = steps.map((s, i) => ({
    ...s,
    isRetry:
      s.jobStepType === "CALL_AGENT" &&
      steps.slice(0, i).some((x) => x.jobStepType === "CALL_AGENT"),
  }));

  return (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/50">
        <div className="flex items-center gap-2">
          {isJobActive && (
            <RiLoader4Line className="w-3.5 h-3.5 animate-spin text-blue-600 shrink-0" />
          )}
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
            Pipeline thực thi
          </span>
          <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded-full bg-zinc-100 text-zinc-600">
            {steps.length} bước
          </span>
        </div>
        <span className="text-[11px] text-zinc-400">
          {isJobActive ? "Đang thực thi trực tiếp..." : "Nhấp vào bước để xem log chi tiết"}
        </span>
      </div>

      {/* Steps List: Thanh cuộn ngang mượt mà trên 1 dòng với mũi tên nối */}
      <div className="p-3 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max pb-0.5">
          {groupedSteps.map((step, idx) => {
            const meta = STEP_METAS[step.jobStepType] ?? {
              label: step.jobStepType,
              icon: "FileText",
            };
            const Icon = ICON_MAP[meta.icon] ?? RiFileTextLine;
            const isSelected = activeStepId === step.id;

            const isSuccess = step.status === "SUCCESS";
            const isRunning = step.status === "RUNNING";
            const isFailed = step.status === "FAILED";

            return (
              <React.Fragment key={step.id}>
                <button
                  type="button"
                  onClick={() => onSelectStep(step.id)}
                  className={`shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border text-left transition-all ${
                    isSelected
                      ? "bg-indigo-50/80 border-indigo-500 shadow-xs ring-1 ring-indigo-500/30 text-indigo-950 font-semibold"
                      : isRunning
                      ? "bg-blue-50/80 border-blue-300 text-blue-950"
                      : "bg-zinc-50/80 hover:bg-zinc-100 border-zinc-200 text-zinc-700"
                  }`}
                >
                  {/* Status Indicator Icon */}
                  <div className="shrink-0 flex items-center">
                    {isRunning ? (
                      <RiLoader4Line className="w-3.5 h-3.5 animate-spin text-blue-600" />
                    ) : isSuccess ? (
                      <RiCheckboxCircleFill className="w-3.5 h-3.5 text-emerald-600" />
                    ) : isFailed ? (
                      <RiCloseCircleFill className="w-3.5 h-3.5 text-red-600" />
                    ) : (
                      <Icon className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                  </div>

                  {/* Step Label */}
                  <span
                    className={`text-xs ${
                      isSelected
                        ? "font-bold text-indigo-950"
                        : isSuccess
                        ? "font-medium text-zinc-800"
                        : isRunning
                        ? "font-semibold text-blue-900"
                        : "font-medium text-zinc-600"
                    }`}
                  >
                    {meta.label}
                  </span>

                  {step.isRetry && (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-100 px-1 py-0.2 rounded">
                      <RiRefreshLine className="w-2 h-2" /> RETRY
                    </span>
                  )}

                  {/* Index tag */}
                  <span className="text-[10px] font-mono text-zinc-400 ml-0.5">
                    #{idx + 1}
                  </span>
                </button>

                {/* Arrow connector between steps */}
                {(idx < groupedSteps.length - 1 || inferredNext) && (
                  <RiArrowRightLine className="w-3.5 h-3.5 text-zinc-400 shrink-0 select-none" />
                )}
              </React.Fragment>
            );
          })}

          {inferredNext && (
            <div
              className="shrink-0 flex items-center gap-2 px-3 py-1.5 rounded-lg border border-blue-300 bg-blue-50/80 text-blue-950 shadow-xs"
              aria-live="polite"
            >
              <RiLoader4Line className="w-3.5 h-3.5 animate-spin text-blue-600 shrink-0" />
              <span className="text-xs font-semibold text-blue-900">
                {STEP_METAS[inferredNext.type]?.label ?? inferredNext.type}
              </span>
              {inferredNext.isRetry && (
                <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-100 px-1 py-0.2 rounded">
                  <RiRefreshLine className="w-2 h-2" /> RETRY
                </span>
              )}
              <span className="text-[10px] font-mono text-blue-500 ml-0.5">
                #{steps.length + 1}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
