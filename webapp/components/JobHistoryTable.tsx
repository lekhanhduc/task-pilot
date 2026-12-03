import React from "react";
import {
  RiRefreshLine,
  RiGitPullRequestLine,
  RiInboxLine,
  RiEyeLine,
  RiExternalLinkLine,
} from "react-icons/ri";
import { Job } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface JobHistoryTableProps {
  jobs: Job[];
  onRefresh: () => void;
  onSelectJob: (job: Job) => void;
}

export const JobHistoryTable: React.FC<JobHistoryTableProps> = ({
  jobs,
  onRefresh,
  onSelectJob,
}) => {
  return (
    <div
      className="rounded-xl border overflow-hidden"
      style={{ background: "var(--card)", borderColor: "var(--border)" }}
    >
      {/* Header */}
      <div
        className="px-5 py-3.5 flex items-center justify-between"
        style={{ borderBottom: "1px solid var(--border)", background: "#fafafa" }}
      >
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold" style={{ color: "var(--text-1)" }}>
            Lịch sử tác vụ
          </h2>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium"
            style={{ background: "#f4f4f5", color: "var(--text-2)" }}
          >
            {jobs.length}
          </span>
        </div>
        <button onClick={onRefresh} className="btn-icon" title="Làm mới">
          <RiRefreshLine className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead
            className="whitespace-nowrap"
            style={{
              background: "#fafafa",
              borderBottom: "1px solid var(--border)",
              color: "var(--text-3)",
            }}
          >
            <tr>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px]">ID</th>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px]">Ticket</th>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px]">Tiêu đề</th>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px]">Trạng thái</th>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px]">Tokens</th>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px]">Thời gian</th>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px]">Pull Request</th>
              <th className="py-2.5 px-4 font-semibold uppercase tracking-wider text-[10px] text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12">
                  <RiInboxLine className="w-8 h-8 mx-auto mb-2 text-zinc-300" />
                  <div className="text-xs font-medium text-zinc-500">
                    Chưa có tác vụ nào
                  </div>
                </td>
              </tr>
            ) : (
              jobs.map((j) => (
                <tr
                  key={j.id}
                  className="hover:bg-zinc-50/70 transition-colors"
                >
                  <td className="py-3 px-4 font-mono font-medium text-zinc-400">
                    #{j.id}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className="font-mono font-bold text-xs px-2 py-0.5 rounded-md text-white"
                      style={{ background: "var(--accent)" }}
                    >
                      {j.ticketKey}
                    </span>
                  </td>
                  <td className="py-3 px-4 max-w-xs lg:max-w-md xl:max-w-xl">
                    <div className="text-zinc-800 truncate font-medium">
                      {j.ticketTitle || "N/A"}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={j.status} size="sm" />
                  </td>
                  <td className="py-3 px-4 font-mono text-zinc-500">
                    {(j.totalTokens || 0).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-zinc-500">
                    {j.createdAt
                      ? new Date(j.createdAt).toLocaleDateString("vi-VN")
                      : "---"}
                  </td>
                  <td className="py-3 px-4">
                    {j.pullRequestUrl ? (
                      <a
                        href={j.pullRequestUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                      >
                        <RiGitPullRequestLine className="w-3.5 h-3.5" />
                        PR
                        <RiExternalLinkLine className="w-3 h-3 opacity-60" />
                      </a>
                    ) : (
                      <span className="text-zinc-300">—</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => onSelectJob(j)}
                      className="btn btn-secondary btn-xs"
                    >
                      <RiEyeLine className="w-3 h-3" />
                      Xem
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
