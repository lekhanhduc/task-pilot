"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  RiUserAddLine,
  RiSearchLine,
  RiLockLine,
  RiCheckboxCircleFill,
  RiErrorWarningLine,
  RiCloseLine,
  RiFileCopyLine,
  RiCheckLine,
  RiFilter3Line,
  RiArrowDownSLine,
  RiRefreshLine,
} from "react-icons/ri";
import { useAuth } from "@/hooks";
import { userService } from "@/services/userService";
import { UserAccount, UserRole } from "@/types";

const ROLE_STYLES: Record<UserRole, { label: string; cls: string }> = {
  ADMIN: {
    label: "Admin",
    cls: "bg-indigo-50 text-indigo-700 border-indigo-200",
  },
  DEVELOPER: {
    label: "Developer",
    cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  VIEWER: {
    label: "Viewer",
    cls: "bg-zinc-100 text-zinc-600 border-zinc-200",
  },
};

function formatCompactTokens(val: number): string {
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(2)}M`;
  if (val >= 1_000) return `${Math.round(val / 1_000)}k`;
  return String(val);
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "Chưa đăng nhập";
  return new Date(iso).toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

type RoleFilterValue = "ALL" | UserRole;

const ROLE_FILTER_OPTIONS: {
  value: RoleFilterValue;
  label: string;
  desc: string;
  dotColor: string;
}[] = [
  {
    value: "ALL",
    label: "Tất cả vai trò",
    desc: "Hiển thị toàn bộ tài khoản",
    dotColor: "#71717a",
  },
  {
    value: "ADMIN",
    label: "Admin",
    desc: "Toàn quyền quản trị hệ thống",
    dotColor: "#6366f1",
  },
  {
    value: "DEVELOPER",
    label: "Developer",
    desc: "Khởi chạy AI Agent & tích hợp",
    dotColor: "#10b981",
  },
  {
    value: "VIEWER",
    label: "Viewer",
    desc: "Chỉ xem tiến độ & lịch sử",
    dotColor: "#a1a1aa",
  },
];

function RoleFilterDropdown({
  value,
  onChange,
  counts,
}: {
  value: RoleFilterValue;
  onChange: (val: RoleFilterValue) => void;
  counts: Record<RoleFilterValue, number>;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const activeOption =
    ROLE_FILTER_OPTIONS.find((opt) => opt.value === value) ??
    ROLE_FILTER_OPTIONS[0];

  return (
    <div ref={containerRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all bg-white ${
          open
            ? "border-indigo-500 ring-2 ring-indigo-500/15 text-zinc-900"
            : "border-zinc-200 hover:border-zinc-300 text-zinc-700"
        }`}
      >
        <RiFilter3Line className="w-3.5 h-3.5 text-zinc-400" />
        <span className="text-zinc-400">Vai trò:</span>
        <span className="inline-flex items-center gap-1.5 font-semibold text-zinc-900">
          <span
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: activeOption.dotColor }}
          />
          {activeOption.label}
        </span>
        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded-full bg-zinc-100 text-zinc-600">
          {counts[activeOption.value]}
        </span>
        <RiArrowDownSLine
          className={`w-4 h-4 text-zinc-400 transition-transform ${
            open ? "rotate-180 text-indigo-600" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 sm:left-auto sm:right-0 mt-1.5 w-64 bg-white border border-zinc-200 rounded-xl shadow-lg p-1.5 z-30 space-y-0.5"
        >
          <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Lọc theo vai trò
          </div>
          {ROLE_FILTER_OPTIONS.map((opt) => {
            const selected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`w-full text-left px-2.5 py-2 rounded-lg flex items-center justify-between gap-2 transition-colors ${
                  selected
                    ? "bg-indigo-50/80 text-indigo-950"
                    : "hover:bg-zinc-50 text-zinc-700"
                }`}
              >
                <div className="flex items-start gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full mt-1.5 shrink-0"
                    style={{ background: opt.dotColor }}
                  />
                  <div className="min-w-0">
                    <div
                      className={`text-xs leading-tight ${
                        selected ? "font-semibold text-indigo-900" : "font-medium text-zinc-800"
                      }`}
                    >
                      {opt.label}
                    </div>
                    <div className="text-[10px] text-zinc-400 truncate mt-0.5">
                      {opt.desc}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500">
                    {counts[opt.value]}
                  </span>
                  {selected && (
                    <RiCheckLine className="w-3.5 h-3.5 text-indigo-600" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const ROLE_CARD_OPTIONS: {
  value: UserRole;
  label: string;
  hint: string;
  dotColor: string;
}[] = [
  {
    value: "DEVELOPER",
    label: "Developer",
    hint: "Chạy AI & PR",
    dotColor: "#10b981",
  },
  {
    value: "ADMIN",
    label: "Admin",
    hint: "Toàn quyền",
    dotColor: "#6366f1",
  },
  {
    value: "VIEWER",
    label: "Viewer",
    hint: "Chỉ xem",
    dotColor: "#a1a1aa",
  },
];

function RoleSelectorCards({
  value,
  onChange,
}: {
  value: UserRole;
  onChange: (role: UserRole) => void;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {ROLE_CARD_OPTIONS.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={`text-left p-2.5 rounded-xl border transition-all relative ${
              selected
                ? "border-indigo-500 bg-indigo-50/70 ring-2 ring-indigo-500/15"
                : "border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-zinc-300"
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-900">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: opt.dotColor }}
                />
                {opt.label}
              </span>
              {selected && (
                <RiCheckLine className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              )}
            </div>
            <div className="text-[10px] text-zinc-500 mt-1 leading-tight">
              {opt.hint}
            </div>
          </button>
        );
      })}
    </div>
  );
}

export const AdminPanel: React.FC = () => {
  const {
    currentUser,
    createUser,
  } = useAuth();

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | UserRole>("ALL");
  const [toast, setToast] = useState<string | null>(null);

  const fetchUsers = React.useCallback(async () => {
    setIsLoadingUsers(true);
    setUsersError(null);
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (err: unknown) {
      setUsersError(
        err instanceof Error ? err.message : "Không thể tải danh sách người dùng."
      );
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    userService
      .getAllUsers()
      .then((data) => {
        if (!cancelled) {
          setUsers(data);
          setUsersError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setUsersError(
            err instanceof Error ? err.message : "Không thể tải danh sách người dùng."
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingUsers(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Create User Modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newFullName, setNewFullName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newDept, setNewDept] = useState("Backend Engineering");
  const [newRole, setNewRole] = useState<UserRole>("DEVELOPER");
  const [newQuota, setNewQuota] = useState(1_000_000);
  const [newPassword, setNewPassword] = useState("TP@2026#Dev");
  const [createError, setCreateError] = useState<string | null>(null);
  const [createdSummary, setCreatedSummary] = useState<string | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.department ?? "").toLowerCase().includes(q);
    return matchesRole && matchesQuery;
  });

  const activeCount = users.filter((u) => u.status === "ACTIVE").length;
  const lockedCount = users.filter((u) => u.status === "LOCKED").length;
  const totalTokensUsed = users.reduce((acc, u) => acc + (u.tokensUsedThisMonth || 0), 0);
  const totalTokenQuota = users.reduce((acc, u) => acc + (u.tokenQuotaMonthly || 0), 0);
  const totalJobsCount = users.reduce((acc, u) => acc + (u.jobsCount ?? 0), 0);

  const openCreateModal = () => {
    setNewFullName("");
    setNewEmail("");
    setNewDept("Backend Engineering");
    setNewRole("DEVELOPER");
    setNewQuota(1_000_000);
    setNewPassword(`TP@${Math.floor(1000 + Math.random() * 9000)}`);
    setCreateError(null);
    setCreatedSummary(null);
    setCopiedSummary(false);
    setShowCreateModal(true);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError(null);
    const res = createUser({
      fullName: newFullName,
      email: newEmail,
      password: newPassword,
      role: newRole,
      department: newDept,
      tokenQuotaMonthly: newQuota,
    });
    if (!res.ok || !res.user) {
      setCreateError(res.error || "Không thể tạo tài khoản.");
      return;
    }
    setCreatedSummary(
      `TaskPilot Account\nEmail: ${res.user.email}\nMật khẩu tạm: ${newPassword}\nVai trò: ${res.user.role}`
    );
    showToast(`Đã cấp tài khoản cho ${res.user.fullName}`);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-5">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 px-4 py-2.5 rounded-lg text-xs font-semibold shadow-lg bg-emerald-600 text-white flex items-center gap-2">
          <RiCheckboxCircleFill className="w-4 h-4" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-zinc-900 tracking-tight">
              Quản Trị Hệ Thống TaskPilot
            </h2>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Theo dõi tài khoản thành viên, phân quyền RBAC và tổng lượng Token sử dụng trong tháng
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={fetchUsers}
            disabled={isLoadingUsers}
            className="btn btn-secondary btn-sm"
            title="Làm mới danh sách người dùng"
          >
            <RiRefreshLine className={`w-3.5 h-3.5 ${isLoadingUsers ? "animate-spin" : ""}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn btn-primary btn-sm"
          >
            <RiUserAddLine className="w-3.5 h-3.5" />
            <span>Cấp Tài Khoản</span>
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
            Tổng tài khoản
          </div>
          <div className="text-2xl font-bold text-zinc-900 mt-1 font-mono">
            {users.length}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            {users.filter((u) => u.role === "ADMIN").length} Admin ·{" "}
            {users.filter((u) => u.role === "DEVELOPER").length} Dev ·{" "}
            {users.filter((u) => u.role === "VIEWER").length} Viewer
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
            Đang hoạt động
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-1 font-mono">
            {activeCount}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            {lockedCount} tài khoản đang bị khóa
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
            Token tháng này
          </div>
          <div className="text-2xl font-bold text-indigo-600 mt-1 font-mono">
            {formatCompactTokens(totalTokensUsed)}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Tổng hạn mức: {formatCompactTokens(totalTokenQuota)}
          </div>
        </div>

        <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-xs">
          <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
            Jobs tháng này
          </div>
          <div className="text-2xl font-bold text-zinc-900 mt-1 font-mono">
            {totalJobsCount}
          </div>
          <div className="text-[11px] text-zinc-500 mt-1">
            Tổng lượt chạy toàn hệ thống
          </div>
        </div>
      </div>

      {/* USERS & ACCESS CONTROL */}
      <div className="bg-white border border-zinc-200 rounded-xl shadow-xs">
          {/* Toolbar */}
          <div className="p-4 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-50/50 rounded-t-xl">
            <div className="relative flex-1 max-w-sm">
              <RiSearchLine className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm theo tên, email hoặc phòng ban..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-zinc-200 bg-white focus:border-indigo-500 outline-none"
              />
            </div>

            <RoleFilterDropdown
              value={roleFilter}
              onChange={setRoleFilter}
              counts={{
                ALL: users.length,
                ADMIN: users.filter((u) => u.role === "ADMIN").length,
                DEVELOPER: users.filter((u) => u.role === "DEVELOPER").length,
                VIEWER: users.filter((u) => u.role === "VIEWER").length,
              }}
            />
          </div>

          {/* Users Table */}
          {usersError && (
            <div className="m-4 flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
              <RiErrorWarningLine className="w-4 h-4 shrink-0" />
              <span>{usersError}</span>
            </div>
          )}

          <div className="overflow-x-auto rounded-b-xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50 border-b border-zinc-100 text-[10px] uppercase tracking-wider text-zinc-400 font-semibold">
                <tr>
                  <th className="py-2.5 px-4">Thành viên</th>
                  <th className="py-2.5 px-4">Vai trò</th>
                  <th className="py-2.5 px-4">Trạng thái</th>
                  <th className="py-2.5 px-4">Quota Token / tháng</th>
                  <th className="py-2.5 px-4">Jobs</th>
                  <th className="py-2.5 px-4">Đăng nhập cuối</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {isLoadingUsers && users.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-zinc-400">
                      Đang tải danh sách người dùng...
                    </td>
                  </tr>
                ) : filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-zinc-400">
                      Không tìm thấy người dùng phù hợp.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                  const roleMeta = ROLE_STYLES[u.role];
                  const isSelf =
                    u.id === currentUser?.id ||
                    u.email.toLowerCase() === currentUser?.email.toLowerCase();
                  const pct =
                    u.tokenQuotaMonthly > 0
                      ? Math.min(
                          100,
                          Math.round((u.tokensUsedThisMonth / u.tokenQuotaMonthly) * 100)
                        )
                      : 0;

                  return (
                    <tr key={u.id} className="hover:bg-zinc-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {u.fullName
                              .split(" ")
                              .slice(-2)
                              .map((w) => w[0])
                              .join("")
                              .toUpperCase()}
                          </div>
                          <div>
                            <div className="font-semibold text-zinc-900 flex items-center gap-1.5">
                              <span>{u.fullName}</span>
                              {isSelf && (
                                <span className="text-[10px] px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-500 font-medium">
                                  Bạn
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-zinc-400">
                              {u.email}
                              {u.department ? ` · ${u.department}` : ""}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${roleMeta.cls}`}
                        >
                          {roleMeta.label}
                        </span>
                      </td>

                      <td className="py-3 px-4">
                        {u.status === "ACTIVE" ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Hoạt động
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                            <RiLockLine className="w-3 h-3" />
                            Đã khóa
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 min-w-[170px]">
                        {u.role === "VIEWER" ? (
                          <span className="text-[11px] text-zinc-400 italic">
                            Không cấp quyền chạy Job
                          </span>
                        ) : (
                          <div className="space-y-1">
                            <div className="flex justify-between text-[11px] font-mono">
                              <span className="text-zinc-700 font-semibold">
                                {formatCompactTokens(u.tokensUsedThisMonth)}
                              </span>
                              <span className="text-zinc-400">
                                / {formatCompactTokens(u.tokenQuotaMonthly)}
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  pct >= 90
                                    ? "bg-red-500"
                                    : pct >= 75
                                    ? "bg-amber-500"
                                    : "bg-indigo-600"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 font-mono text-zinc-600">
                        {u.jobsCount ?? 0}
                      </td>

                      <td className="py-3 px-4 text-[11px] text-zinc-500">
                        {formatDateTime(u.lastLoginAt)}
                      </td>
                    </tr>
                  );
                }))}
              </tbody>
            </table>
          </div>
        </div>

      {/* MODAL: CREATE USER */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full border border-zinc-200 shadow-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <RiUserAddLine className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-zinc-900">
                  Cấp Tài Khoản Mới
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="text-zinc-400 hover:text-zinc-700 p-1"
              >
                <RiCloseLine className="w-4 h-4" />
              </button>
            </div>

            {createdSummary ? (
              <div className="p-5 space-y-4">
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-start gap-2">
                  <RiCheckboxCircleFill className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>
                    Tài khoản đã được tạo! Bạn có thể dùng thông tin bên dưới để đăng nhập thử ở màn hình Login.
                  </span>
                </div>
                <pre className="p-3 bg-zinc-900 text-zinc-100 rounded-xl text-xs font-mono whitespace-pre-wrap">
                  {createdSummary}
                </pre>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(createdSummary);
                      setCopiedSummary(true);
                    }}
                    className="btn btn-secondary btn-sm"
                  >
                    {copiedSummary ? (
                      <>
                        <RiCheckLine className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Đã sao chép</span>
                      </>
                    ) : (
                      <>
                        <RiFileCopyLine className="w-3.5 h-3.5" />
                        <span>Sao chép thông tin</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="btn btn-primary btn-sm"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateUser} className="p-5 space-y-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Họ và tên <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Email công việc <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="dev@taskpilot.dev"
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1.5">
                    Vai trò & Quyền hạn
                  </label>
                  <RoleSelectorCards value={newRole} onChange={setNewRole} />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Phòng ban
                  </label>
                  <input
                    type="text"
                    value={newDept}
                    onChange={(e) => setNewDept(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs outline-none focus:border-indigo-500"
                  />
                </div>

                {newRole !== "VIEWER" && (
                  <div>
                    <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                      Quota Token / tháng
                    </label>
                    <input
                      type="number"
                      step={100000}
                      min={100000}
                      value={newQuota}
                      onChange={(e) => setNewQuota(Number(e.target.value) || 0)}
                      className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-semibold text-zinc-700 mb-1">
                    Mật khẩu khởi tạo <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-xs font-mono outline-none focus:border-indigo-500"
                  />
                </div>

                {createError && (
                  <div className="flex items-start gap-2 p-2.5 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700">
                    <RiErrorWarningLine className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{createError}</span>
                  </div>
                )}

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="btn btn-secondary btn-sm"
                  >
                    Hủy
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm">
                    Cấp tài khoản
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
