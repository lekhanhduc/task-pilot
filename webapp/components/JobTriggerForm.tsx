import React, { useState } from "react";
import {
  RiPlayFill,
  RiLoader4Line,
  RiErrorWarningLine,
  RiSparkling2Line,
  RiTicketLine,
  RiCloseLine,
} from "react-icons/ri";

interface JobTriggerFormProps {
  onSubmit: (ticket: string, prompt?: string) => Promise<void>;
  isSubmitting: boolean;
}

export const JobTriggerForm: React.FC<JobTriggerFormProps> = ({
  onSubmit,
  isSubmitting,
}) => {
  const [ticket, setTicket] = useState("");
  const [prompt, setPrompt] = useState("");
  const [showPrompt, setShowPrompt] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticket.trim()) return;
    setError(null);
    try {
      await onSubmit(ticket.trim(), prompt.trim() || undefined);
      setTicket("");
      setPrompt("");
      setShowPrompt(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Khởi tạo thất bại");
    }
  };

  return (
    <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs">
      {/* Header */}
      <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <RiTicketLine className="w-4 h-4 text-indigo-600" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900">
            Khởi chạy tác vụ mới
          </h3>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-4 space-y-3">
        {/* Ticket Input */}
        <div>
          <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
            Mã Ticket Jira <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-mono text-xs select-none">
              #
            </span>
            <input
              type="text"
              placeholder="KAN-1, PROJ-101..."
              value={ticket}
              onChange={(e) => setTicket(e.target.value.toUpperCase())}
              required
              className="w-full pl-7 pr-3 py-2 text-xs font-mono font-medium rounded-lg border border-zinc-200 bg-zinc-50/50 hover:bg-white focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all"
            />
          </div>
        </div>

        {/* Toggle prompt button / Prompt area */}
        {!showPrompt ? (
          <button
            type="button"
            onClick={() => setShowPrompt(true)}
            className="flex items-center gap-1.5 text-xs text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
          >
            <RiSparkling2Line className="w-3.5 h-3.5" />
            <span>+ Thêm chỉ dẫn cho AI (Prompt)</span>
          </button>
        ) : (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-zinc-600 flex items-center gap-1">
                <RiSparkling2Line className="w-3.5 h-3.5 text-purple-600" />
                Chỉ dẫn chi tiết
              </label>
              <button
                type="button"
                onClick={() => {
                  setPrompt("");
                  setShowPrompt(false);
                }}
                className="text-zinc-400 hover:text-zinc-600 text-xs flex items-center"
              >
                <RiCloseLine className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              rows={2}
              placeholder="VD: Cần bổ sung xử lý token refresh khi hết hạn..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full p-2.5 text-xs rounded-lg border border-zinc-200 bg-zinc-50/50 hover:bg-white focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all resize-none"
            />
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="flex items-start gap-2 p-2 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
            <RiErrorWarningLine className="w-3.5 h-3.5 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || !ticket.trim()}
          className="btn btn-primary w-full"
        >
          {isSubmitting ? (
            <>
              <RiLoader4Line className="w-3.5 h-3.5 animate-spin" />
              <span>Đang khởi tạo...</span>
            </>
          ) : (
            <>
              <RiPlayFill className="w-3.5 h-3.5" />
              <span>Khởi chạy AI Agent</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
