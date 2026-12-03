import React, { useState } from "react";
import { RiTerminalBoxLine, RiFileCopyLine, RiCheckLine } from "react-icons/ri";
import { JobStep } from "@/types";

interface StepTerminalProps {
  step: JobStep | undefined;
}

const STATUS_COLOR: Record<string, string> = {
  SUCCESS: "#4ade80",
  FAILED: "#f87171",
  RUNNING: "#60a5fa",
  PENDING: "#a1a1aa",
};

export const StepTerminal: React.FC<StepTerminalProps> = ({ step }) => {
  const [copied, setCopied] = useState(false);

  const copy = () => {
    if (step?.detail) {
      navigator.clipboard.writeText(step.detail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      className="rounded-xl overflow-hidden flex flex-col border shadow-xs h-[360px] lg:h-[420px] xl:h-[480px]"
      style={{ background: "#0d1117", borderColor: "#21262d" }}
    >
      {/* Title bar */}
      <div
        className="flex items-center justify-between px-3.5 py-2 shrink-0 select-none"
        style={{ background: "#161b22", borderBottom: "1px solid #21262d" }}
      >
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f56" }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ffbd2e" }} />
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#27c93f" }} />
          </div>
          <div className="flex items-center gap-1.5 ml-1">
            <RiTerminalBoxLine className="w-3.5 h-3.5 text-zinc-500" />
            <span className="text-[11px] font-mono text-zinc-400">
              {step ? step.jobStepType : "terminal"}
            </span>
          </div>
        </div>

        {/* Copy */}
        {step?.detail && (
          <button
            onClick={copy}
            className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded transition-all"
            style={{
              background: "#21262d",
              color: copied ? "#4ade80" : "#8b949e",
              border: "1px solid #30363d",
            }}
          >
            {copied ? (
              <>
                <RiCheckLine className="w-3 h-3 text-emerald-400" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <RiFileCopyLine className="w-3 h-3" />
                <span>Sao chép</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Body */}
      <div
        className="flex-1 overflow-y-auto p-4 font-mono text-xs leading-relaxed"
        style={{ color: "#c9d1d9" }}
      >
        {step ? (
          <div className="space-y-2.5">
            {/* Status line */}
            <div className="flex items-center gap-2 text-xs">
              <span style={{ color: "#238636" }}>❯</span>
              <span style={{ color: "#6e7681" }}>status:</span>
              <span
                className="font-bold text-[11px]"
                style={{ color: STATUS_COLOR[step.status] ?? "#8b949e" }}
              >
                {step.status}
              </span>
            </div>

            {/* Summary */}
            {step.summary && (
              <div className="text-zinc-400 text-xs">
                <span style={{ color: "#238636" }}>// </span>
                {step.summary}
              </div>
            )}

            {/* Output */}
            <div className="border-t pt-2.5" style={{ borderColor: "#21262d" }}>
              {step.detail ? (
                <pre
                  className="whitespace-pre-wrap break-words text-[11px] leading-relaxed font-mono"
                  style={{ color: "#e6edf3" }}
                >
                  {step.detail}
                </pre>
              ) : (
                <span className="italic text-zinc-600 text-xs">
                  Không có dữ liệu log cho bước này
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center gap-2 text-zinc-500">
            <RiTerminalBoxLine className="w-8 h-8 text-zinc-600" />
            <div className="text-center text-xs">
              <div className="font-medium text-zinc-400">Chưa chọn bước nào</div>
              <div className="text-[11px] text-zinc-600 mt-0.5">
                Nhấp vào một bước trong pipeline ở trên để xem log chi tiết
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
