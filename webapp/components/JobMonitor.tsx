import React from "react";
import {
  RiPulseLine, RiTimeLine,
  RiCheckboxCircleFill, RiErrorWarningFill,
  RiLoader4Line, RiRefreshLine,
  RiArrowDownLine, RiArrowUpLine,
} from "react-icons/ri";
import { Job, JobStep } from "@/types";

interface JobMonitorProps { job: Job; steps: JobStep[]; isPolling: boolean; }

export const JobMonitor: React.FC<JobMonitorProps> = ({ job, steps, isPolling }) => {
  const ok    = steps.filter(s => s.status === "SUCCESS").length;
  const fail  = steps.filter(s => s.status === "FAILED").length;
  const total = steps.length;
  const pct   = total > 0 ? Math.round(ok / total * 100) : 0;
  const retries = Math.max(0, steps.filter(s => s.jobStepType === "CALL_AGENT").length - 1);

  const duration = (() => {
    if (!job.startedAt) return 0;
    const end = job.finishedAt ? new Date(job.finishedAt).getTime() : Date.now();
    return Math.round((end - new Date(job.startedAt).getTime()) / 1000);
  })();
  const fmt = (s: number) => s >= 60 ? `${Math.floor(s/60)}m ${s%60}s` : `${s}s`;

  const barColor =
    job.status === "SUCCESS" ? "#22c55e" :
    job.status === "FAILED"  ? "#ef4444" :
    job.status === "RUNNING" ? "var(--accent)" : "#a1a1aa";

  const totalTok = job.totalTokens || 0;
  const inp = job.totalInput || 0;
  const out = job.totalOutput || 0;

  return (
    <div className="rounded-xl border overflow-hidden" style={{ background: "var(--card)", borderColor: "var(--border)" }}>
      {/* Header */}
      <div
        className="px-5 py-3 flex items-center justify-between"
        style={{ borderBottom: "1px solid var(--border)", background: "#fafafa" }}
      >
        <div className="flex items-center gap-2">
          <RiPulseLine className="w-4 h-4" style={{ color: "var(--accent)" }} />
          <span className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>Trạng thái thực thi</span>
          {isPolling && (
            <span className="relative flex h-1.5 w-1.5 ml-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full" style={{ background: "#22c55e", opacity: 0.75 }} />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ background: "#16a34a" }} />
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 text-xs font-mono" style={{ color: "var(--text-2)" }}>
          <RiTimeLine className="w-3.5 h-3.5" />
          {fmt(duration)}
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium" style={{ color: "var(--text-2)" }}>
              {ok}/{total} bước hoàn thành
            </span>
            <span className="text-xs font-mono font-bold" style={{ color: "var(--text-1)" }}>{pct}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: "#f4f4f5" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${pct}%`,
                background: barColor,
                animation: job.status === "RUNNING" ? "pulse 2s cubic-bezier(.4,0,.6,1) infinite" : "none",
              }}
            />
          </div>
        </div>

        {/* Token breakdown */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Input", val: inp,  icon: RiArrowDownLine, c: "#3b82f6", bg: "#eff6ff", border: "#bfdbfe" },
            { label: "Output", val: out, icon: RiArrowUpLine,   c: "#a855f7", bg: "#faf5ff", border: "#e9d5ff" },
            { label: "Total",  val: totalTok, icon: null,       c: "var(--text-1)", bg: "#fafafa", border: "var(--border)" },
          ].map(({ label, val, icon: Icon, c, bg, border }) => (
            <div
              key={label}
              className="rounded-lg p-3 text-center border"
              style={{ background: bg, borderColor: border }}
            >
              <div className="flex items-center justify-center gap-1 mb-1" style={{ color: c }}>
                {Icon && <Icon className="w-3 h-3" />}
                <span className="text-[10px] font-semibold uppercase tracking-wider">{label}</span>
              </div>
              <div className="text-sm font-mono font-bold" style={{ color: c }}>{val.toLocaleString()}</div>
            </div>
          ))}
        </div>

        {/* Status alert */}
        {job.status === "RUNNING" && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg" style={{ background: "var(--running-bg)", border: "1px solid var(--running-border)" }}>
            <RiLoader4Line className="w-4 h-4 animate-spin shrink-0" style={{ color: "var(--running)" }} />
            <span className="text-xs font-medium" style={{ color: "var(--running)" }}>AI Agent đang thực thi...</span>
          </div>
        )}
        {job.status === "SUCCESS" && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg" style={{ background: "var(--success-bg)", border: "1px solid var(--success-border)" }}>
            <RiCheckboxCircleFill className="w-4 h-4 shrink-0" style={{ color: "var(--success)" }} />
            <span className="text-xs font-medium" style={{ color: "var(--success)" }}>Hoàn thành — tất cả bước đã thực thi thành công.</span>
          </div>
        )}
        {job.status === "FAILED" && (
          <div className="flex items-start gap-3 px-3 py-2.5 rounded-lg" style={{ background: "var(--error-bg)", border: "1px solid var(--error-border)" }}>
            <RiErrorWarningFill className="w-4 h-4 mt-0.5 shrink-0" style={{ color: "var(--error)" }} />
            <div>
              <div className="text-xs font-bold" style={{ color: "var(--error)" }}>Thất bại</div>
              {job.errorMessage && <div className="text-xs mt-0.5" style={{ color: "#b91c1c" }}>{job.errorMessage}</div>}
            </div>
          </div>
        )}
        {fail > 0 && retries > 0 && (
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs" style={{ background: "var(--warning-bg)", border: "1px solid var(--warning-border)", color: "var(--warning)" }}>
            <RiRefreshLine className="w-3.5 h-3.5" />
            <span><strong>{retries} retry</strong> đã được thực hiện</span>
          </div>
        )}
      </div>
    </div>
  );
};
