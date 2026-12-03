"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import axiosClient from "@/api/axiosClient";
import { API_ENDPOINTS } from "@/api/apiEndPoint";
import {
  RiSendPlaneLine,
  RiRefreshLine,
  RiDeleteBinLine,
  RiCheckboxCircleFill,
  RiCloseCircleLine,
  RiLoader4Line,
  RiCloseLine,
  RiSettings4Line,
} from "react-icons/ri";

interface NotificationSettingItem {
  id: number;
  type: "DISCORD" | "EMAIL";
  name: string;
  webhookUrl: string;
  enabled: boolean;
  extraSettings?: Record<string, string>;
  createdAt?: string;
}

interface ProviderInfo {
  id: "DISCORD" | "EMAIL" | "SLACK" | "TEAMS" | "TELEGRAM";
  name: string;
  desc: string;
  logo: string;
  supported: boolean;
}

const PROVIDERS: ProviderInfo[] = [
  {
    id: "DISCORD",
    name: "Discord",
    desc: "Gửi thông báo và kết quả thực thi qua Discord Webhook",
    logo: "/logos/discord.svg",
    supported: true,
  },
  {
    id: "EMAIL",
    name: "Email SMTP",
    desc: "Gửi báo cáo tiến trình định dạng HTML tới email người nhận",
    logo: "/logos/gmail.webp",
    supported: true,
  },
  {
    id: "SLACK",
    name: "Slack",
    desc: "Incoming Webhooks & tương tác Block Kit đa kênh",
    logo: "/logos/slack.webp",
    supported: false,
  },
  {
    id: "TEAMS",
    name: "Microsoft Teams",
    desc: "Bắn MessageCard và connector alert vào Teams channel",
    logo: "/logos/microsoft-team.webp",
    supported: false,
  },
  {
    id: "TELEGRAM",
    name: "Telegram",
    desc: "Bot API nhắn tin thông báo tức thì vào Telegram Group",
    logo: "/logos/telegram.webp",
    supported: false,
  },
];

export const NotificationSettings: React.FC = () => {
  const [channels, setChannels] = useState<NotificationSettingItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState<{ text: string; isError?: boolean } | null>(null);

  // Modal state
  const [activeModalProvider, setActiveModalProvider] = useState<"DISCORD" | "EMAIL" | null>(null);
  const [formName, setFormName] = useState("");
  const [formEndpoint, setFormEndpoint] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [testingId, setTestingId] = useState<number | null>(null);

  const showToast = (text: string, isError = false) => {
    setToastMessage({ text, isError });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const loadChannels = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await axiosClient.get<unknown, NotificationSettingItem[]>(
        API_ENDPOINTS.NOTIFICATION_SETTINGS
      );
      if (Array.isArray(data)) {
        setChannels(data);
      }
    } catch (err: unknown) {
      console.error("Failed to load notifications:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChannels();
  }, [loadChannels]);

  const openModal = (providerId: "DISCORD" | "EMAIL") => {
    setActiveModalProvider(providerId);
    setFormName("");
    setFormEndpoint("");
  };

  const closeModal = () => {
    setActiveModalProvider(null);
    setFormName("");
    setFormEndpoint("");
  };

  const handleSaveChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeModalProvider || !formName.trim() || !formEndpoint.trim()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        type: activeModalProvider,
        name: formName.trim(),
        webhookUrl: formEndpoint.trim(),
        enabled: true,
        extraSettings: {},
      };

      await axiosClient.post(API_ENDPOINTS.NOTIFICATION_SETTINGS, payload);
      showToast(`Đã thiết lập kênh ${activeModalProvider} thành công!`);
      closeModal();
      void loadChannels();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Lỗi lưu cấu hình", true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (id: number) => {
    try {
      await axiosClient.patch(`${API_ENDPOINTS.NOTIFICATION_SETTINGS}/${id}/toggle`);
      showToast("Đã cập nhật trạng thái kênh");
      void loadChannels();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Lỗi khi chuyển trạng thái", true);
    }
  };

  const handleTest = async (id: number) => {
    setTestingId(id);
    try {
      await axiosClient.post(`${API_ENDPOINTS.NOTIFICATION_SETTINGS}/${id}/test`);
      showToast("Đã gửi thông báo kiểm tra thành công!");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Lỗi khi test thông báo", true);
    } finally {
      setTestingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa kênh thông báo này?")) return;
    try {
      await axiosClient.delete(`${API_ENDPOINTS.NOTIFICATION_SETTINGS}/${id}`);
      showToast("Đã xóa kênh thông báo");
      void loadChannels();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Lỗi khi xóa", true);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Toast */}
      {toastMessage && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-2.5 rounded-lg text-xs font-medium shadow-lg transition-all flex items-center gap-2 ${
            toastMessage.isError
              ? "bg-red-600 text-white"
              : "bg-emerald-600 text-white"
          }`}
        >
          {toastMessage.isError ? (
            <RiCloseCircleLine className="w-4 h-4" />
          ) : (
            <RiCheckboxCircleFill className="w-4 h-4" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="text-base font-bold text-zinc-900 tracking-tight">
          Kênh Thông Báo & Tích Hợp
        </h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Chọn nền tảng bên dưới để thiết lập kênh nhận báo cáo tiến trình tự động từ TaskPilot Worker
        </p>
      </div>

      {/* Supported Providers Grid */}
      <div>
        <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-2.5">
          Nền tảng hỗ trợ
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {PROVIDERS.map((p) => {
            return (
              <div
                key={p.id}
                className={`bg-white border rounded-xl p-4 transition-all flex flex-col justify-between ${
                  p.supported
                    ? "border-zinc-200 hover:border-zinc-300 shadow-xs hover:shadow-sm"
                    : "border-zinc-200/60 bg-zinc-50/50 opacity-60"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="w-9 h-9 rounded-lg bg-white border border-zinc-200 flex items-center justify-center shrink-0 p-1.5">
                      <Image
                        src={p.logo}
                        alt={p.name}
                        width={24}
                        height={24}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    {p.supported ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        Sẵn sàng
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-400">
                        Sắp hỗ trợ
                      </span>
                    )}
                  </div>
                  <h3 className="text-xs font-bold text-zinc-900">{p.name}</h3>
                  <p className="text-[11px] text-zinc-500 mt-1 leading-relaxed">
                    {p.desc}
                  </p>
                </div>

                <div className="mt-3 pt-2.5 border-t border-zinc-100 flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">
                    {p.supported ? "Webhook / SMTP" : "Đang phát triển"}
                  </span>
                  {p.supported ? (
                    <button
                      type="button"
                      onClick={() => openModal(p.id as "DISCORD" | "EMAIL")}
                      className="btn btn-primary btn-xs cursor-pointer"
                    >
                      <RiSettings4Line className="w-3 h-3" />
                      <span>Thiết lập</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="btn btn-secondary btn-xs opacity-50 cursor-not-allowed"
                    >
                      <span>Chưa hỗ trợ</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Configured Channels Table */}
      <div className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-xs mt-6">
        <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h3 className="text-xs font-bold text-zinc-900">Danh Sách Kênh Đang Hoạt Động</h3>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600">
              {channels.length}
            </span>
          </div>
          <button
            type="button"
            onClick={loadChannels}
            disabled={isLoading}
            className="text-xs text-zinc-500 hover:text-zinc-800 flex items-center gap-1 font-medium cursor-pointer"
          >
            <RiRefreshLine className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            <span>Làm mới</span>
          </button>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden divide-y divide-zinc-100">
          {channels.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-zinc-400 leading-relaxed">
              Chưa có kênh nào được cấu hình. Nhấp &quot;Thiết lập&quot; ở danh sách nền tảng phía trên để thêm mới.
            </div>
          ) : (
            channels.map((ch) => (
              <div key={ch.id} className="p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-semibold text-xs text-zinc-900 truncate">
                    {ch.name}
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      ch.enabled
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-zinc-100 text-zinc-500"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        ch.enabled ? "bg-emerald-500" : "bg-zinc-400"
                      }`}
                    />
                    {ch.enabled ? "Đang bật" : "Đã tắt"}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                      ch.type === "DISCORD"
                        ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                        : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    }`}
                  >
                    <Image
                      src={ch.type === "DISCORD" ? "/logos/discord.svg" : "/logos/gmail.webp"}
                      alt={ch.type}
                      width={14}
                      height={14}
                      className="w-3.5 h-3.5 object-contain shrink-0"
                    />
                    <span>{ch.type}</span>
                  </span>
                  <span className="font-mono text-[11px] text-zinc-500 truncate min-w-0 flex-1">
                    {ch.webhookUrl || "-"}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleTest(ch.id)}
                    disabled={testingId === ch.id}
                    className="btn btn-secondary btn-xs cursor-pointer"
                  >
                    {testingId === ch.id && (
                      <RiLoader4Line className="w-3 h-3 animate-spin" />
                    )}
                    <span>Test</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggle(ch.id)}
                    className="btn btn-secondary btn-xs cursor-pointer"
                  >
                    {ch.enabled ? "Tắt" : "Bật"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(ch.id)}
                    className="btn-icon text-zinc-400 hover:text-red-600 cursor-pointer"
                    title="Xóa kênh"
                  >
                    <RiDeleteBinLine className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-50/60 border-b border-zinc-100 text-zinc-500 font-semibold uppercase text-[10px] tracking-wider whitespace-nowrap">
              <tr>
                <th className="px-4 py-2.5">Tên Kênh</th>
                <th className="px-4 py-2.5">Nền Tảng</th>
                <th className="px-4 py-2.5">Endpoint / Người Nhận</th>
                <th className="px-4 py-2.5">Trạng Thái</th>
                <th className="px-4 py-2.5 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {channels.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-zinc-400">
                    Chưa có kênh nào được cấu hình. Nhấp &quot;Thiết lập&quot; ở danh sách nền tảng phía trên để thêm mới.
                  </td>
                </tr>
              ) : (
                channels.map((ch) => (
                  <tr key={ch.id} className="hover:bg-zinc-50/50 transition-colors">
                    <td className="px-4 py-3 font-semibold text-zinc-800">{ch.name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[10px] font-semibold px-2 py-0.5 rounded-md ${
                          ch.type === "DISCORD"
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        <Image
                          src={ch.type === "DISCORD" ? "/logos/discord.svg" : "/logos/gmail.webp"}
                          alt={ch.type}
                          width={14}
                          height={14}
                          className="w-3.5 h-3.5 object-contain shrink-0"
                        />
                        <span>{ch.type}</span>
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-zinc-500">
                      {ch.webhookUrl || "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          ch.enabled
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-zinc-100 text-zinc-500"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            ch.enabled ? "bg-emerald-500" : "bg-zinc-400"
                          }`}
                        />
                        {ch.enabled ? "Đang bật" : "Đã tắt"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleTest(ch.id)}
                          disabled={testingId === ch.id}
                          className="btn btn-secondary btn-xs cursor-pointer"
                        >
                          {testingId === ch.id && (
                            <RiLoader4Line className="w-3 h-3 animate-spin" />
                          )}
                          <span>Test</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggle(ch.id)}
                          className="btn btn-secondary btn-xs cursor-pointer"
                        >
                          {ch.enabled ? "Tắt" : "Bật"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(ch.id)}
                          className="btn-icon text-zinc-400 hover:text-red-600 cursor-pointer"
                          title="Xóa kênh"
                        >
                          <RiDeleteBinLine className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Setup Modal */}
      {activeModalProvider && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-zinc-200 shadow-xl overflow-hidden">
            {/* Modal Header */}
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-white border border-zinc-200 flex items-center justify-center shrink-0 p-1.5">
                  <Image
                    src={activeModalProvider === "DISCORD" ? "/logos/discord.svg" : "/logos/gmail.webp"}
                    alt={activeModalProvider}
                    width={20}
                    height={20}
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <h3 className="text-xs font-bold text-zinc-900">
                    {activeModalProvider === "DISCORD"
                      ? "Thiết Lập Discord Webhook"
                      : "Thiết Lập Email Nhận Tin"}
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    {activeModalProvider === "DISCORD"
                      ? "Kết nối kênh Discord để nhận thông báo real-time"
                      : "Cấu hình hòm thư nhận báo cáo định dạng HTML"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="text-zinc-400 hover:text-zinc-700 p-1 rounded-md transition-colors"
              >
                <RiCloseLine className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveChannel} className="p-5 space-y-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                  Tên kênh gợi nhớ <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder={
                    activeModalProvider === "DISCORD"
                      ? "VD: Engineering Alerts Discord"
                      : "VD: Dev Lead Notification Email"
                  }
                  className="w-full bg-zinc-50 hover:bg-white border border-zinc-200 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 rounded-lg px-3 py-2 text-xs text-zinc-900 outline-none transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                  {activeModalProvider === "DISCORD"
                    ? "Discord Webhook URL"
                    : "Địa chỉ Email người nhận"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type={activeModalProvider === "DISCORD" ? "url" : "email"}
                  value={formEndpoint}
                  onChange={(e) => setFormEndpoint(e.target.value)}
                  placeholder={
                    activeModalProvider === "DISCORD"
                      ? "https://discord.com/api/webhooks/..."
                      : "lead-dev@company.com"
                  }
                  className="w-full bg-zinc-50 hover:bg-white border border-zinc-200 focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/10 rounded-lg px-3 py-2 text-xs text-zinc-900 outline-none transition-all"
                  required
                />
                <p className="text-[10px] text-zinc-400 mt-1">
                  {activeModalProvider === "DISCORD"
                    ? "Vào Channel Settings > Integrations > Webhooks trên Discord để sao chép URL."
                    : "TaskPilot Worker sẽ tự động gửi email sau khi job kết thúc."}
                </p>
              </div>

              {/* Modal Footer */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="btn btn-secondary btn-sm cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn btn-primary btn-sm cursor-pointer"
                >
                  {isSubmitting ? (
                    <RiLoader4Line className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <RiSendPlaneLine className="w-3.5 h-3.5" />
                  )}
                  <span>Lưu kết nối</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
