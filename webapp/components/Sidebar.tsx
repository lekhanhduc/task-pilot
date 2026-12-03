import React from "react";
import Image from "next/image";
import {
  RiLayoutGridLine,
  RiHistoryLine,
  RiSettings3Line,
  RiNotification3Line,
  RiShieldUserLine,
  RiLogoutBoxRLine,
  RiCloseLine,
} from "react-icons/ri";
import { UserAccount, UserTokenUsage } from "@/types";

export type Tab = "dashboard" | "history" | "settings" | "notifications" | "admin";

interface SidebarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  jobsCount: number;
  currentUser?: UserAccount | null;
  tokenUsage?: UserTokenUsage | null;
  onLogout?: () => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

function formatCompactTokens(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}k`;
  return String(val);
}

const NAV = [
  {
    id: "dashboard" as Tab,
    label: "Dashboard",
    sub: "Giám sát & khởi chạy",
    icon: RiLayoutGridLine,
    roles: ["ADMIN", "DEVELOPER", "VIEWER"],
  },
  {
    id: "history" as Tab,
    label: "Lịch sử",
    sub: "Các tác vụ đã chạy",
    icon: RiHistoryLine,
    roles: ["ADMIN", "DEVELOPER", "VIEWER"],
  },
  {
    id: "settings" as Tab,
    label: "Cài đặt",
    sub: "Jira · Sandbox · GitHub",
    icon: RiSettings3Line,
    roles: ["ADMIN", "DEVELOPER"],
  },
  {
    id: "notifications" as Tab,
    label: "Thông báo",
    sub: "Discord · Email Webhook",
    icon: RiNotification3Line,
    roles: ["ADMIN", "DEVELOPER"],
  },
  {
    id: "admin" as Tab,
    label: "Quản trị",
    sub: "Tài khoản · Quota Token",
    icon: RiShieldUserLine,
    roles: ["ADMIN"],
  },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  jobsCount,
  currentUser,
  tokenUsage,
  onLogout,
  mobileOpen = false,
  onCloseMobile,
}) => {
  const visibleNav = NAV.filter(
    (item) => !currentUser || item.roles.includes(currentUser.role)
  );

  const initials = currentUser?.fullName
    ? currentUser.fullName
        .split(" ")
        .slice(-2)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
    : "TP";

  const sidebarContent = (isMobile: boolean) => (
    <aside
      style={{ background: "var(--sidebar-bg)", borderRight: "1px solid var(--sidebar-border)" }}
      className={`${
        isMobile ? "w-64 h-full" : "w-56 h-screen sticky top-0 hidden md:flex"
      } shrink-0 flex flex-col select-none`}
    >
    {/* Brand */}
    <div style={{ borderBottom: "1px solid var(--sidebar-border)" }} className="px-4 py-4 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg overflow-hidden shrink-0 border border-zinc-700/70 bg-zinc-900">
          <Image
            src="/logos/agent.jpg"
            alt="TaskPilot Agent"
            width={32}
            height={32}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <div className="text-white font-semibold text-sm tracking-tight">TaskPilot</div>
        </div>
      </div>
      {isMobile && onCloseMobile && (
        <button
          type="button"
          onClick={onCloseMobile}
          className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Đóng menu"
        >
          <RiCloseLine className="w-4 h-4" />
        </button>
      )}
    </div>

    {/* Nav */}
    <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
      <p
        className="px-2 pt-1 pb-2 text-[10px] font-semibold tracking-widest uppercase"
        style={{ color: "#52525b" }}
      >
        Navigation
      </p>
      {visibleNav.map((item) => {
        const active = activeTab === item.id;
        const Icon = item.icon;
        return (
          <button
            key={item.id}
            onClick={() => {
              setActiveTab(item.id);
              onCloseMobile?.();
            }}
            className="w-full text-left flex items-center gap-3 px-2.5 py-2.5 rounded-lg transition-all"
            style={
              active
                ? { background: "rgba(99,102,241,.18)", color: "#c7d2fe" }
                : { background: "transparent", color: "var(--sidebar-text)" }
            }
            onMouseEnter={(e) => {
              if (!active) (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
            }}
            onMouseLeave={(e) => {
              if (!active) (e.currentTarget as HTMLElement).style.background = "transparent";
            }}
          >
            <Icon
              className="w-4 h-4 shrink-0"
              style={{ color: active ? "#818cf8" : "#52525b" }}
            />
            <div className="min-w-0">
              <div className="text-xs font-medium leading-tight" style={{ color: active ? "#e0e7ff" : "#a1a1aa" }}>
                {item.label}
                {item.id === "history" && jobsCount > 0 && (
                  <span
                    className="ml-2 text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                    style={{ background: "rgba(99,102,241,.3)", color: "#c7d2fe" }}
                  >
                    {jobsCount}
                  </span>
                )}
              </div>
              <div className="text-[10px] mt-0.5 truncate" style={{ color: "#52525b" }}>
                {item.sub}
              </div>
            </div>
            {active && (
              <span className="ml-auto w-1 h-4 rounded-full shrink-0" style={{ background: "#6366f1" }} />
            )}
          </button>
        );
      })}
    </nav>

    {/* Current User & Logout */}
    {currentUser && (
      <div
        className="p-3 space-y-2.5"
        style={{ borderTop: "1px solid var(--sidebar-border)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white shrink-0"
            style={{ background: "rgba(99,102,241,0.35)", border: "1px solid rgba(129,140,248,0.3)" }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-zinc-100 truncate">
              {currentUser.fullName}
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span
                className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded"
                style={
                  currentUser.role === "ADMIN"
                    ? { background: "rgba(99,102,241,0.28)", color: "#c7d2fe" }
                    : currentUser.role === "DEVELOPER"
                    ? { background: "rgba(16,185,129,0.2)", color: "#6ee7b7" }
                    : { background: "rgba(255,255,255,0.1)", color: "#a1a1aa" }
                }
              >
                {currentUser.role}
              </span>
              <span className="text-[10px] truncate" style={{ color: "#71717a" }}>
                {currentUser.email}
              </span>
            </div>
          </div>
        </div>

        {tokenUsage && (
          <div
            className="rounded-lg px-2.5 py-2 space-y-1.5"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <div className="flex items-center justify-between text-[10px]">
              <span style={{ color: "#a1a1aa" }}>Token tháng {tokenUsage.month.slice(5)}</span>
              <span className="font-mono font-semibold text-zinc-200">
                {formatCompactTokens(tokenUsage.tokensUsedThisMonth)} /{" "}
                <span style={{ color: "#71717a" }}>
                  {formatCompactTokens(tokenUsage.tokenQuotaMonthly)}
                </span>
              </span>
            </div>
            <div
              className="w-full h-1 rounded-full overflow-hidden"
              style={{ background: "rgba(255,255,255,0.08)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round(tokenUsage.usagePercentage))}%`,
                  background:
                    tokenUsage.usagePercentage >= 90
                      ? "#ef4444"
                      : tokenUsage.usagePercentage >= 75
                      ? "#f59e0b"
                      : "#6366f1",
                }}
              />
            </div>
          </div>
        )}

        {onLogout && (
          <button
            type="button"
            onClick={() => {
              onCloseMobile?.();
              onLogout();
            }}
            className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors"
            style={{
              background: "rgba(255,255,255,0.05)",
              color: "#d4d4d8",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(239,68,68,0.18)";
              (e.currentTarget as HTMLElement).style.color = "#fca5a5";
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.background = "rgba(255,255,255,0.05)";
              (e.currentTarget as HTMLElement).style.color = "#d4d4d8";
            }}
          >
            <RiLogoutBoxRLine className="w-3.5 h-3.5" />
            <span>Đăng xuất</span>
          </button>
        )}
      </div>
    )}
  </aside>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      {sidebarContent(false)}

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent(true)}</div>
        </div>
      )}
    </>
  );
};
