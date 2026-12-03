import React from "react";
import { RiRefreshLine, RiLoader4Line, RiInboxLine } from "react-icons/ri";
import { Job } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface JobSelectorListProps {
  jobs: Job[];
  selectedJobId?: number;
  isLoading: boolean;
  onSelectJob: (job: Job) => void;
  onRefresh: () => void;
}

export const JobSelectorList: React.FC<JobSelectorListProps> = ({
  jobs,
  selectedJobId,
  isLoading,
  onSelectJob,
  onRefresh,
}) => {
  return (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-2.5 border-b border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
            Tác vụ gần đây
          </h3>
          <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded-full bg-zinc-100 text-zinc-600">
            {jobs.length}
          </span>
        </div>
        <button
          onClick={onRefresh}
          className="p-1 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          title="Làm mới"
        >
          <RiRefreshLine className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* List */}
      <div className="divide-y divide-zinc-100 max-h-[380px] xl:max-h-[480px] overflow-y-auto">
        {isLoading && jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2">
            <RiLoader4Line className="w-5 h-5 animate-spin text-indigo-600" />
            <span className="text-xs text-zinc-400">Đang tải danh sách...</span>
          </div>
        ) : jobs.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 gap-2 text-zinc-400">
            <RiInboxLine className="w-6 h-6 text-zinc-300" />
            <span className="text-xs">Chưa có tác vụ nào</span>
          </div>
        ) : (
          jobs.map((job) => {
            const isSelected = selectedJobId === job.id;
            return (
              <button
                key={job.id}
                onClick={() => onSelectJob(job)}
                className={`w-full text-left px-3 py-2 transition-all block ${
                  isSelected
                    ? "bg-indigo-50/70 border-l-2 border-indigo-600"
                    : "hover:bg-zinc-50 border-l-2 border-transparent"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span
                      className={`font-mono text-xs font-bold whitespace-nowrap shrink-0 ${
                        isSelected ? "text-indigo-700" : "text-zinc-900"
                      }`}
                    >
                      {job.ticketKey}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-400 whitespace-nowrap shrink-0">
                      #{job.id}
                    </span>
                    {job.startedAt && (
                      <span className="text-[10px] text-zinc-400 font-mono whitespace-nowrap shrink-0">
                        · {new Date(job.startedAt).toLocaleTimeString("vi-VN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    )}
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={job.status} size="xs" />
                  </div>
                </div>
                <p
                  className="text-[11px] text-zinc-500 truncate mt-0.5"
                  title={job.ticketTitle}
                >
                  {job.ticketTitle || "Đang lấy tiêu đề..."}
                </p>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
};
