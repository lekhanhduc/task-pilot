import React from "react";
import {
  RiGitPullRequestLine,
  RiExternalLinkLine,
  RiLoader4Line,
  RiGitBranchLine,
  RiTimeLine,
  RiCpuLine,
  RiArrowDownLine,
  RiArrowUpLine,
  RiCheckLine,
  RiErrorWarningLine,
  RiRefreshLine,
} from "react-icons/ri";
import { Job, JobStep } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface JobHeaderCardProps {
  job: Job;
  steps?: JobStep[];
  isPolling: boolean;
}

export const JobHeaderCard: React.FC<JobHeaderCardProps> = ({
  job,
  steps = [],
  isPolling,
}) => {
  const total = job.totalTokens || 0;
  const inp = job.totalInput || 0;
  const out = job.totalOutput || 0;

  const successSteps = steps.filter((s) => s.status === "SUCCESS").length;
  const totalSteps = steps.length;
  const progress = totalSteps > 0 ? Math.round((successSteps / totalSteps) * 100) : 0;

  const retries = Math.max(
    0,
    steps.filter((s) => s.jobStepType === "CALL_AGENT").length - 1
  );

  const duration = (() => {
    if (!job.startedAt) return 0;
    const end = job.finishedAt ? new Date(job.finishedAt).getTime() : Date.now();
    return Math.round((end - new Date(job.startedAt).getTime()) / 1000);
  })();

  const formatDuration = (s: number) =>
    s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;

  return (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
      {/* Main Info Header */}
      <div className="p-4 border-b border-zinc-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Tags row */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-bold bg-indigo-600 text-white px-2 py-0.5 rounded-md">
              {job.ticketKey}
            </span>
            <span className="text-xs font-mono text-zinc-400">#{job.id}</span>
            <StatusBadge status={job.status} size="sm" />

            {job.branchName && (
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-zinc-600 bg-zinc-100 px-2 py-0.5 rounded border border-zinc-200">
                <RiGitBranchLine className="w-3 h-3 text-purple-600" />
                {job.branchName}
              </span>
            )}

            {isPolling && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                <RiLoader4Line className="w-2.5 h-2.5 animate-spin" />
                Live
              </span>
            )}

            {retries > 0 && (
              <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                <RiRefreshLine className="w-2.5 h-2.5" />
                {retries} retry
              </span>
            )}
          </div>

          {/* Action button: Solid Indigo Pill */}
          {job.pullRequestUrl && (
            <a
              href={job.pullRequestUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold shadow-xs transition-all whitespace-nowrap shrink-0 no-underline cursor-pointer"
            >
              <RiGitPullRequestLine className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Xem Pull Request</span>
              <RiExternalLinkLine className="w-3 h-3 text-white/80 shrink-0" />
            </a>
          )}
        </div>

        {/* Ticket Title */}
        <h2 className="text-sm sm:text-base font-semibold text-zinc-900 mt-2.5 leading-snug">
          {job.ticketTitle || "Đang lấy thông tin Jira ticket..."}
        </h2>

        {/* Error notice if failed */}
        {job.errorMessage && (
          <div className="mt-2.5 flex items-start gap-2 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            <RiErrorWarningLine className="w-3.5 h-3.5 mt-0.5 shrink-0 text-red-600" />
            <span className="font-medium">{job.errorMessage}</span>
          </div>
        )}
      </div>

      {/* Progress Strip */}
      <div className="w-full bg-zinc-100 h-1 overflow-hidden">
        <div
          className={`h-full transition-all duration-500 ${
            job.status === "SUCCESS"
              ? "bg-emerald-500"
              : job.status === "FAILED"
              ? "bg-red-500"
              : "bg-indigo-600"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Unified Compact Metrics Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 divide-x divide-y sm:divide-y-0 divide-zinc-100 bg-zinc-50/60 text-xs">
        {/* Metric 1: Steps */}
        <div className="px-3.5 py-2.5">
          <div className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
            Tiến độ
          </div>
          <div className="font-semibold text-zinc-800 mt-0.5 flex items-center gap-1.5">
            <span>{successSteps}/{totalSteps} bước</span>
            <span className="text-[11px] font-mono text-zinc-400">({progress}%)</span>
          </div>
        </div>

        {/* Metric 2: Total Tokens */}
        <div className="px-3.5 py-2.5">
          <div className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <RiCpuLine className="w-3 h-3 text-zinc-400" />
            <span>Tổng Tokens</span>
          </div>
          <div className="font-mono font-bold text-zinc-900 mt-0.5">
            {total.toLocaleString()}
          </div>
        </div>

        {/* Metric 3: Input / Output Breakdown */}
        <div className="px-3.5 py-2.5 col-span-2 sm:col-span-1">
          <div className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
            Tokens In / Out
          </div>
          <div className="flex items-center gap-2 mt-0.5 font-mono text-xs font-semibold">
            <span className="text-blue-600 flex items-center" title="Input tokens">
              <RiArrowDownLine className="w-3 h-3" />
              {inp.toLocaleString()}
            </span>
            <span className="text-zinc-300">/</span>
            <span className="text-purple-600 flex items-center" title="Output tokens">
              <RiArrowUpLine className="w-3 h-3" />
              {out.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Metric 4: Duration */}
        <div className="px-3.5 py-2.5">
          <div className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-1">
            <RiTimeLine className="w-3 h-3 text-zinc-400" />
            <span>Thời lượng</span>
          </div>
          <div className="font-mono font-semibold text-zinc-800 mt-0.5">
            {formatDuration(duration)}
          </div>
        </div>

        {/* Metric 5: Time window */}
        <div className="px-3.5 py-2.5">
          <div className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
            Bắt đầu / Kết thúc
          </div>
          <div className="font-mono text-[11px] text-zinc-600 mt-0.5">
            {job.startedAt
              ? new Date(job.startedAt).toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : "--:--"}
            {" → "}
            {job.finishedAt
              ? new Date(job.finishedAt).toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })
              : job.status === "RUNNING"
              ? "..."
              : "--:--"}
          </div>
        </div>
      </div>
    </div>
  );
};
